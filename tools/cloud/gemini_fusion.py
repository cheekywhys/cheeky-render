# tools/cloud/gemini_fusion.py — long_fusion_1_v2_fix1: the WHOLE video voiced by Gemini TTS in the GitHub cloud.
# Key: env GEMINI_API_KEY (repo secret), never printed. Jobs: tools/arena/data/gemini_fusion_jobs.json (written by tools/cloud/fusion_gemini_chain.mjs).
#   python gemini_fusion.py <budget_main> <budget_alt>   → out/gemf/<piece>.wav (24 kHz mono, trimmed), out/gemf/times.json
# Rules (task v2 p.6 / fix1 p.6): style in speech_metadata.style (never in the text — it would be read aloud); ≤ 2 voices and ≤ 10 lines a request;
# every piece Whisper-checked; a bad piece is re-voiced (only the bad ones, regrouped) up to 2 more times; ≤ budget_main requests on MAIN,
# then ALT models with budget_alt each. EVERY HTTP call (also failed / 429) counts.
import json, os, sys, time, base64, wave, io, pathlib, urllib.request, urllib.error, re, difflib

OUT = pathlib.Path('out/gemf'); (OUT / 'raw').mkdir(parents=True, exist_ok=True)
API = 'https://generativelanguage.googleapis.com/v1beta'
KEY = os.environ.get('GEMINI_API_KEY', '').strip().lstrip('﻿')
MAIN = 'gemini-3.8-flash-tts'; ALTS = ['gemini-3.1-flash-tts', 'gemini-2.5-flash-tts']
# 15.12 (long_maze_1 revoice): env MAIN_MODEL / ALT_MODELS (comma list, '-' = none) pick other models; env GC=1 → one line a request via
# models/<m>:generateContent (style as a spoken-instruction prefix), the fallback when 'interactions' does not know the model. Defaults unchanged.
if os.environ.get('MAIN_MODEL', '').strip(): MAIN = os.environ['MAIN_MODEL'].strip()
if os.environ.get('ALT_MODELS', '').strip(): ALTS = [m for m in os.environ['ALT_MODELS'].split(',') if m.strip() and m.strip() != '-']
GC = os.environ.get('GC', '').strip() == '1'
SPEC = json.loads(pathlib.Path(os.environ.get('JOBS') or 'tools/arena/data/gemini_fusion_jobs.json').read_text(encoding='utf-8'))   # env JOBS (12.12, lifts): another jobs file; default = fusion
PIECES = {p['name']: p for p in SPEC['pieces']}          # name → {name, voice, style, say, check, soft[]}
COMMON = set(SPEC.get('common', []))
LOG = {'requests': {}, 'items': [], 'pieces': {}, 'abort': None}

def post(path, body):
    r = urllib.request.Request(f'{API}/{path}', data=json.dumps(body).encode(), headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=300) as f: return 200, json.loads(f.read())
    except urllib.error.HTTPError as e:
        t = e.read().decode('utf-8', 'replace'); return e.code, (t.replace(KEY, '***') if KEY else t)
    except Exception as e: return 0, str(e)

def find_audio(j):
    if isinstance(j, dict):
        if isinstance(j.get('data'), str) and len(j['data']) > 1000: return j['data']
        for v in j.values():
            r = find_audio(v)
            if r: return r
    elif isinstance(j, list):
        for v in reversed(j):
            r = find_audio(v)
            if r: return r
    return None

def to_pcm(raw):
    import numpy as np
    if raw[:4] == b'RIFF':
        with wave.open(io.BytesIO(raw)) as w: sr, ch, pcm = w.getframerate(), w.getnchannels(), w.readframes(w.getnframes())
        a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
        if ch > 1: a = a.reshape(-1, ch).mean(1)
        return a, sr
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768, 24000

def body(model, names):
    voices = list(dict.fromkeys(PIECES[n]['voice'] for n in names)); multi = len(voices) > 1
    content = []
    for i, n in enumerate(names):
        p = PIECES[n]; txt = p['say'] + ('' if multi or i == len(names) - 1 else ' <long pause>')
        meta = {'type': 'speech_metadata', 'style': p['style']}
        if multi: meta['speaker'] = p['voice']
        content.append({'type': 'text', 'text': txt, 'annotations': [meta]})
    sc = {'speakers': [{'speaker': v, 'voice': v} for v in voices]} if multi else [{'voice': voices[0]}]
    return {'model': model, 'input': [{'type': 'user_input', 'content': content}], 'response_format': {'type': 'audio'}, 'generation_config': {'speech_config': sc}}

BUD = {}
def model_now():
    for m in [MAIN] + ALTS:
        if LOG['requests'].get(m, 0) < BUD[m] and m not in LOG.get('dead', []): return m
    return None

def tts(job, names, tag):
    while True:
        m = model_now()
        if m is None: LOG['abort'] = LOG['abort'] or 'budget spent'; return None
        if sum(LOG['requests'].values()): time.sleep(6.5)   # Tier 1: 10 requests / min
        t0 = time.time()
        if GC:
            p = PIECES[names[0]]
            code, j = post(f'models/{m}:generateContent', {'contents': [{'parts': [{'text': f"Say it {p['style']}: {p['say']}"}]}],
                'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': p['voice']}}}}})
        else: code, j = post('interactions', body(m, names))
        dt = round(time.time() - t0, 2)
        LOG['requests'][m] = LOG['requests'].get(m, 0) + 1
        e = {'job': job, 'try': tag, 'model': m, 'code': code, 'gen_s': dt, 'n': sum(LOG['requests'].values()), 'lines': len(names)}
        if code == 200:
            b = find_audio(j)
            if b:
                a, sr = to_pcm(base64.b64decode(b)); e['audio_s'] = round(len(a) / sr, 2); LOG['items'].append(e); return a, sr
            e['error'] = 'no audio: ' + json.dumps(j)[:600]; LOG['items'].append(e); return None
        err = j if isinstance(j, str) else json.dumps(j); e['error'] = err[:1500]; LOG['items'].append(e)
        if code == 429:
            if 'PerDay' in err or 'per day' in err.lower(): LOG.setdefault('dead', []).append(m); continue   # this model's day is over → next model
            mm = re.search(r'"retryDelay":\s*"(\d+)s"', err); time.sleep(int(mm.group(1)) + 2 if mm else 30); continue
        if code in (400, 404) and m != MAIN and m not in LOG.get('dead', []): LOG.setdefault('dead', []).append(m); continue
        if code >= 500 or code == 0: time.sleep(10); continue
        LOG['abort'] = f'{job}: HTTP {code}'; return None

# ---------------- audio ----------------
def frames_db(a, sr, hop=0.01):
    import numpy as np
    h = int(sr * hop); n = len(a) // h
    r = np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12); return 20 * np.log10(r), hop

def silences(a, sr, min_len=0.18):
    db, hop = frames_db(a, sr); thr = max(-48, db.max() - 38); q = db < thr; out = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * hop >= min_len: out.append((i * hop, j * hop))
            i = j
        else: i += 1
    return out

def trim(a, sr, pad=0.04):
    db, hop = frames_db(a, sr); thr = max(-50, db.max() - 40); idx = [i for i, d in enumerate(db) if d > thr]
    if not idx: return a
    s = max(0, int((idx[0] * hop - pad) * sr)); e = min(len(a), int(((idx[-1] + 1) * hop + pad) * sr)); return a[s:e]

def save(path, a, sr):
    import numpy as np
    with wave.open(str(path), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())

ASR = None
def hear(a, sr):
    import numpy as np
    global ASR
    if ASR is None:
        from faster_whisper import WhisperModel; ASR = WhisperModel('small.en', device='cpu', compute_type='int8')
    x = np.interp(np.arange(0, len(a) * 16000 / sr) * sr / 16000, np.arange(len(a)), a).astype(np.float32)
    segs, info = ASR.transcribe(x, language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False)
    ws = [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in (s.words or [])]
    return {'text': ' '.join(w['w'] for w in ws), 'words': ws}

INTERJ = re.compile(r'^(o+h*|wo+h*|w+o+|ha+|hah?|h+m+|u+h+|a+h+|bo+h*|bu+|ye+a+h*|ya+y*|e+h*|whe+|u+)$')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def num_words(n):   # 10.12: Whisper writes numbers as digits — compare them as words
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' and ' + num_words(n % 100))
    return ' '.join(num_words(x) for x in str(n))
def norm(s):
    s = s.lower().replace('’', "'").replace('-', ' ')
    s = re.sub(r'(\d+)\s*\.\s*(\d+)', lambda m: num_words(m.group(1)) + ' point ' + ' '.join(ONES[int(c)] for c in m.group(2)), s)
    s = re.sub(r'\d+', lambda m: ' ' + num_words(m.group(0)) + ' ', s)
    return [re.sub(r'(.)\1+', r'\1', w) for w in re.findall(r"[a-z0-9']+", s)]

def judge(p, heard):
    """every common word heard (fuzzy ≥ .75); a soft word (an invented / foreign name) ≥ .5 against a heard word or two joined;
    at most one extra non-shout word; nothing heard = bad."""
    want = norm(p['check']); got = norm(heard['text']); soft = set(norm(' '.join(p.get('soft', []))))
    sim = lambda x, y: difflib.SequenceMatcher(None, x, y).ratio()
    pairs = got + [a + b for a, b in zip(got, got[1:])]
    if not [w for w in want if not INTERJ.match(w)]: return True, 'shout (only its length is checked)'
    miss = [w for w in want if not INTERJ.match(w) and w not in soft and max([sim(w, g) for g in got] or [0]) < .75]
    miss += [w for w in want if w in soft and max([sim(w, g) for g in pairs] or [0]) < .5]
    extra = [g for g in got if not INTERJ.match(g) and max([sim(g, w) for w in want] + [sim(g, w2) for w2 in [a + b for a, b in zip(want, want[1:])]] or [0]) < .6]
    if miss: return False, 'missing: ' + ' '.join(miss) + (' | extra: ' + ' '.join(extra) if extra else '')
    if len(extra) > 1: return False, 'extra words: ' + ' '.join(extra)
    return True, 'ok' if not extra else 'ok (1 extra: ' + extra[0] + ')'

def cut(names, a, sr):
    n = len(names); H = hear(a, sr); sil = silences(a, sr)
    sw = []; [sw.extend((k, w) for w in norm(PIECES[nm]['check'])) for k, nm in enumerate(names)]
    hw = [(i, w) for i, x in enumerate(H['words']) for w in norm(x['w'])[:1]]
    sm = difflib.SequenceMatcher(None, [w for _, w in sw], [w for _, w in hw], autojunk=False)
    line_of = {}
    for bl in sm.get_matching_blocks():
        for d in range(bl.size): line_of[hw[bl.b + d][0]] = sw[bl.a + d][0]
    cuts = []
    for k in range(n - 1):
        ends = [H['words'][i]['e'] for i, l in line_of.items() if l <= k]; starts = [H['words'][i]['s'] for i, l in line_of.items() if l > k]
        if not ends or not starts: cuts = None; break
        lo, hi = max(ends), min(starts)
        if hi < lo: cuts = None; break
        inside = [(s, e) for s, e in sil if e > lo and s < hi]
        if inside: s, e = max(inside, key=lambda x: min(x[1], hi) - max(x[0], lo)); cuts.append((max(s, lo) + min(e, hi)) / 2)
        else: cuts.append((lo + hi) / 2)
    how = 'whisper words'
    if cuts is None or any(b <= a_ for a_, b in zip(cuts, cuts[1:])):
        if len(sil) < n - 1: return None, 'too few pauses', H
        big = sorted(sorted(sil, key=lambda x: x[1] - x[0], reverse=True)[:n - 1]); cuts = [(s + e) / 2 for s, e in big]; how = 'longest silences'
    edges = [0] + [int(c * sr) for c in cuts] + [len(a)]
    return [trim(a[edges[k]:edges[k + 1]], sr) for k in range(n)], how, H

def regroup(names):
    """bad pieces → new jobs: ≤ 2 voices, ≤ 10 lines (≤ 5 per voice when two)."""
    byv = {}
    for n in names: byv.setdefault(PIECES[n]['voice'], []).append(n)
    vs = sorted(byv, key=lambda v: -len(byv[v])); jobs = []
    while vs:
        v1 = vs.pop(0)
        if not vs or len(byv[v1]) >= 10: jobs.append(byv[v1][:10]); byv[v1] = byv[v1][10:]
        else:
            v2 = vs.pop(0); a, b = byv[v1][:5], byv[v2][:5]; m = []
            for i in range(max(len(a), len(b))): m += a[i:i + 1] + b[i:i + 1]
            jobs.append(m); byv[v1] = byv[v1][5:]; byv[v2] = byv[v2][5:]
            if byv[v2]: vs.insert(0, v2)
        if byv[v1]: vs.insert(0, v1)
    return jobs

def run(bm, ba):
    BUD[MAIN] = bm
    for m in ALTS: BUD[m] = ba
    t0 = time.time(); res = {}; queue = [(j['name'], j['pieces'], 't1') for j in SPEC['jobs']]; jn = 0
    while queue and not LOG['abort']:
        job, names, tag = queue.pop(0); jn += 1
        r = tts(job, names, tag)
        if r is None:
            for n in names: res.setdefault(n, {'ok': False, 'why': 'no audio', 'tries': 0})
            continue
        a, sr = r; save(OUT / 'raw' / f'{job}_{tag}.wav', a, sr)
        out = cut(names, a, sr); bad = []
        if out[0] is None:
            bad = list(names); LOG['pieces'][f'{job}_{tag}'] = 'cut failed: ' + out[1]
        else:
            pieces, how, H = out
            for n, pc in zip(names, pieces):
                h = hear(pc, sr); ok, why = judge(PIECES[n], h); prev = res.get(n); tries = (prev or {}).get('tries', 0) + 1
                if len(pc) < .25 * sr: ok, why = False, 'piece too short'
                rec = {'ok': ok, 'why': why, 'heard': h['text'], 'dur': round(len(pc) / sr, 2), 'tries': tries, 'try': tag, 'job': job, 'file': f'{n}.wav'}
                if prev is None or not prev.get('file') or (ok and not prev['ok']): save(OUT / f'{n}.wav', pc, sr); res[n] = rec   # keep the first take, a good one replaces a bad one
                else: prev['tries'] = tries; prev.setdefault('later', []).append(f"{tag}: {why} «{h['text']}»")
                if not ok: bad.append(n)
        bad = [n for n in bad if not res.get(n, {}).get('ok') and res.get(n, {}).get('tries', 1) < 3]
        nxt = {'t1': 't2', 't2': 't3'}.get(tag)
        if bad and nxt:
            for g in regroup(bad): queue.append((f'{job}r', g, nxt))
        (OUT / 'times.json').write_text(json.dumps({**LOG, 'final': res, 'total_s': round(time.time() - t0, 1)}, indent=1, ensure_ascii=False), encoding='utf-8')
    LOG['final'] = res; LOG['total_s'] = round(time.time() - t0, 1)
    (OUT / 'times.json').write_text(json.dumps(LOG, indent=1, ensure_ascii=False), encoding='utf-8')
    print(f"requests {LOG['requests']}, pieces {sum(1 for r in res.values() if r.get('ok'))}/{len(PIECES)} ok, {LOG['total_s']} s, abort {LOG['abort']}")

if __name__ == '__main__':
    run(int(sys.argv[1]), int(sys.argv[2]))
