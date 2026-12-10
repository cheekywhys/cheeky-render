# tools/cloud/gemini_tts3.py — voice_test_3: Gemini TTS (Tier 1) in the GitHub cloud. Key: env GEMINI_API_KEY (repo secret), never printed.
#   python gemini_tts3.py lines <budget>  → out/gem3/<name>.wav (cut + trimmed, 24 kHz mono), out/gem3/raw/*.wav, out/gem3/times.json
#   python gemini_tts3.py labels          → out/gem3/label_<name>.wav (Kokoro af_heart announcer; env LABELS = JSON {name: text})
# WHY voice_test_2 takes were 5–10 s for 1–2 s lines (Whisper of its wavs, 10.12): the model READ THE STYLE HINT ALOUD
#   («Say like an excited TV game-show host, big and warm. Next contestants…») + ~0.6 s pause. Fix: the style goes into
#   the per-turn `speech_metadata.style` annotation of the Interactions API (not spoken), the text is the bare transcript.
# Economy: one request per voice (single speaker: all 5 lines with <long pause>) or per pair (multi-speaker, 2 voices, 8 turns);
#   the take is cut into lines by Whisper word times + silences; every piece is Whisper-checked; a job with a bad piece is
#   re-voiced ONCE (whole job = 1 request) while the budget lasts. EVERY HTTP call (also failed / 429) counts.
import json, os, sys, time, base64, wave, io, pathlib, urllib.request, urllib.error, re, difflib

OUT = pathlib.Path('out/gem3'); (OUT / 'raw').mkdir(parents=True, exist_ok=True)
API = 'https://generativelanguage.googleapis.com/v1beta'
KEY = os.environ.get('GEMINI_API_KEY', '').strip().lstrip('﻿')
MODEL = os.environ.get('MODEL') or 'gemini-3.8-flash-tts'
# subtitles keep CAPS; the voice text has CAPS words in lower case (rule 09.12) — written out by hand here
LINES = {1: ("Next contestants… Norway… and SWEDEN! Come on down!", "Next contestants… Norway… and Sweden! Come on down!"),
         2: ("WHAT?! That's MY side!", "What?! That's my side!"),
         3: ("Finders keepers! Ha-ha-ha!", "Finders keepers! Ha-ha-ha!"),
         4: ("Boooo! … Ooooh!", "Boooo! … Ooooh!"),
         5: ("I'm NORWEDEN! Look at my flag!", "I'm Norweden! Look at my flag!")}
HOST_STYLE = 'excited TV game-show host, big and warm'
BOO_STYLE = 'booing loudly like a studio audience, then an amazed gasp'
V = {'hostA': ('Puck', HOST_STYLE), 'hostB': ('Sadachbia', HOST_STYLE),
     'ctrA': ('Charon', 'outraged and indignant, shouting'), 'ctrB': ('Zephyr', 'pure joy, shouting, very excited'),
     'ctrC': ('Algenib', 'sly and mocking, with a smirk'), 'ctrD': ('Leda', 'scared and nervous, voice shaking')}
# job = (name, [(variant, line n)] in spoken order); one or two variants per job
JOBS = [('hostA', [('hostA', n) for n in (1, 2, 3, 4, 5)]),
        ('hostB', [('hostB', n) for n in (1, 2, 3, 4, 5)]),
        ('ctrAB', [(v, n) for n in (2, 3, 4, 5) for v in ('ctrA', 'ctrB')]),
        ('ctrCD', [(v, n) for n in (2, 3, 4, 5) for v in ('ctrC', 'ctrD')])]
LOG = {'model': MODEL, 'requests': 0, 'items': [], 'checks': {}, 'api': None}

# ---------------- HTTP ----------------
def post(path, body):
    r = urllib.request.Request(f'{API}/{path}', data=json.dumps(body).encode(), headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=300) as f: return 200, json.loads(f.read())
    except urllib.error.HTTPError as e:
        t = e.read().decode('utf-8', 'replace'); return e.code, (t.replace(KEY, '***') if KEY else t)
    except Exception as e: return 0, str(e)

def find_audio(j):
    """→ base64 string of the audio anywhere in the response (Interactions: steps[].content[] type audio; generateContent: inlineData)."""
    if isinstance(j, dict):
        if isinstance(j.get('data'), str) and len(j['data']) > 1000 and ('audio' in str(j.get('type', '')) + str(j.get('mimeType', '')) + str(j.get('mime_type', '')) or j.get('type') is None): return j['data']
        for v in j.values():
            r = find_audio(v)
            if r: return r
    elif isinstance(j, list):
        for v in reversed(j):
            r = find_audio(v)
            if r: return r
    return None

def skeleton(j):   # the response without the audio — kept for the report
    if isinstance(j, dict): return {k: (f'<{len(v)} chars>' if k == 'data' and isinstance(v, str) else skeleton(v)) for k, v in j.items()}
    if isinstance(j, list): return [skeleton(v) for v in j]
    return j

def to_pcm(raw):
    import numpy as np
    if raw[:4] == b'RIFF':
        with wave.open(io.BytesIO(raw)) as w: sr, ch, pcm = w.getframerate(), w.getnchannels(), w.readframes(w.getnframes())
        a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
        if ch > 1: a = a.reshape(-1, ch).mean(1)
        return a, sr
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768, 24000

def body_interactions(items):
    multi = len({v for v, _ in items}) > 1
    content = []
    for i, (v, n) in enumerate(items):
        txt = LINES[n][1] + ('' if multi or i == len(items) - 1 else ' <long pause>')
        meta = {'type': 'speech_metadata', 'style': BOO_STYLE if n == 4 else V[v][1]}
        if multi: meta['speaker'] = v
        content.append({'type': 'text', 'text': txt, 'annotations': [meta]})
    sc = {'speakers': [{'speaker': v, 'voice': V[v][0]} for v in dict.fromkeys(v for v, _ in items)]} if multi else [{'voice': V[items[0][0]][0]}]
    return {'model': MODEL, 'input': [{'type': 'user_input', 'content': content}], 'response_format': {'type': 'audio'},
            'generation_config': {'speech_config': sc}}

def body_generate(items):   # fallback (old API): style in systemInstruction, transcript only in the text
    vs = list(dict.fromkeys(v for v, _ in items)); multi = len(vs) > 1
    notes = '; '.join(f'{v}: {V[v][1]}' for v in vs) + f'; the line «Boooo! … Ooooh!»: {BOO_STYLE}'
    text = '\n'.join(f'{v}: {LINES[n][1]}' for v, n in items) if multi else ' ... '.join(LINES[n][1] for _, n in items)
    cfg = {'multiSpeakerVoiceConfig': {'speakerVoiceConfigs': [{'speaker': v, 'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': V[v][0]}}} for v in vs]}} if multi \
        else {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': V[vs[0]][0]}}}
    return {'systemInstruction': {'parts': [{'text': f'Speak ONLY the transcript, never these notes or speaker names. Delivery: {notes}.'}]},
            'contents': [{'parts': [{'text': text}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': cfg}}

def tts(job, items, budget, tag):
    """one job = one request (429 → wait and retry, each try counts). → (audio, sr) or None"""
    while LOG['requests'] < budget:
        api = LOG['api'] or 'interactions'
        body = body_interactions(items) if api == 'interactions' else body_generate(items)
        path = 'interactions' if api == 'interactions' else f'models/{MODEL}:generateContent'
        if LOG['requests']: time.sleep(7)   # Tier 1: 10 requests / min
        t0 = time.time(); code, j = post(path, body); dt = round(time.time() - t0, 2); LOG['requests'] += 1
        e = {'job': job, 'try': tag, 'api': api, 'code': code, 'gen_s': dt, 'n': LOG['requests']}
        if code == 200:
            b = find_audio(j)
            if b:
                a, sr = to_pcm(base64.b64decode(b)); LOG['api'] = api
                e.update(audio_s=round(len(a) / sr, 2), sr=sr, usage=j.get('usage') or j.get('usageMetadata'))
                LOG['items'].append(e); (OUT / 'raw' / f'{job}_{tag}.json').write_text(json.dumps(skeleton(j), indent=1)[:20000])
                return a, sr
            e['error'] = 'no audio: ' + json.dumps(skeleton(j))[:1500]; LOG['items'].append(e); return None
        err = j if isinstance(j, str) else json.dumps(j); e['error'] = err[:2000]; LOG['items'].append(e)
        if code == 429:
            m = re.search(r'"retryDelay":\s*"(\d+)s"', err); w = int(m.group(1)) + 2 if m else 30
            if 'PerDay' in err: return None
            time.sleep(w); continue
        if api == 'interactions' and LOG['api'] is None and code in (400, 404): LOG['api'] = 'generate'; continue   # the new API refused the body → old API once
        LOG['abort'] = f'{job}: HTTP {code}'; return None
    return None

# ---------------- audio ----------------
def frames_db(a, sr, hop=0.01):
    import numpy as np
    h = int(sr * hop); n = len(a) // h
    r = np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12); return 20 * np.log10(r), hop

def silences(a, sr, min_len=0.18):
    import numpy as np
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

# ---------------- Whisper ----------------
ASR = None
def hear(a, sr):
    import numpy as np
    global ASR
    if ASR is None:
        from faster_whisper import WhisperModel; ASR = WhisperModel('small.en', device='cpu', compute_type='int8')
    x = np.interp(np.arange(0, len(a) * 16000 / sr) * sr / 16000, np.arange(len(a)), a).astype(np.float32)
    segs, info = ASR.transcribe(x, language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False)
    ws = [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2), 'p': round(w.probability, 2)} for s in segs for w in (s.words or [])]
    return {'text': ' '.join(w['w'] for w in ws), 'words': ws, 'dur': round(len(a) / sr, 2)}

INTERJ = re.compile(r'^(o+h*|wo+|ha+|hah?|h+m+|u+h+|a+h+|bo+h*|bu+|yeah)$')
def norm(s):
    s = s.lower().replace('’', "'").replace('-', ' ')
    return [re.sub(r'(.)\1+', r'\1', w) for w in re.findall(r"[a-z0-9']+", s)]

def judge(text, heard):
    """strict (voice_test_3): every required word heard (fuzzy ≥ .75) AND nothing extra said (except shouts like oh / ha / boo)."""
    want = norm(text); req = [w for w in want if not INTERJ.match(w)]; got = norm(heard['text'])
    sim = lambda x, y: difflib.SequenceMatcher(None, x, y).ratio()
    extra = [g for g in got if not INTERJ.match(g) and max([sim(g, w) for w in want] or [0]) < .75]
    miss = [w for w in req if max([sim(w, g) for g in got] or [0]) < .75]
    if not req and not got: return False, 'nothing heard'
    if miss: return False, 'missing: ' + ' '.join(miss) + (' | extra: ' + ' '.join(extra) if extra else '')
    if extra: return False, 'extra words: ' + ' '.join(extra)
    return True, 'ok'

def cut(job, items, a, sr):
    """take → pieces per line: Whisper word times assign words to lines; each boundary = the longest silence between line i's
    last word and line i+1's first word (fallback: the N-1 longest silences in time order)."""
    n = len(items); H = hear(a, sr); sil = silences(a, sr)
    sw = []; [sw.extend((k, w) for w in norm(LINES[ln][0])) for k, (_, ln) in enumerate(items)]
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
        big = sorted(sorted(sil, key=lambda x: x[1] - x[0], reverse=True)[:n - 1]); cuts = [(s + e) / 2 for s, e in big]; how = 'longest silences'
    edges = [0] + [int(c * sr) for c in cuts] + [len(a)]
    return [trim(a[edges[k]:edges[k + 1]], sr) for k in range(n)], how, H

def lines(budget):
    t0 = time.time(); results = {}
    for job, items in JOBS:
        if LOG.get('abort'): break
        for tag in ('t1', 't2'):
            if LOG.get('abort'): break
            if tag == 't2' and all(results.get((v, n), {}).get('ok') for v, n in items): break
            r = tts(job, items, budget, tag)
            if r is None: LOG['checks'][f'{job}_{tag}'] = 'no audio'; continue
            a, sr = r; save(OUT / 'raw' / f'{job}_{tag}.wav', a, sr)
            pieces, how, H = cut(job, items, a, sr)
            LOG['checks'][f'{job}_{tag}'] = {'cut': how, 'heard_whole': H['text'], 'take_s': round(len(a) / sr, 2)}
            for (v, n), p in zip(items, pieces):
                h = hear(p, sr); ok, why = judge(LINES[n][0], h); key = (v, n); prev = results.get(key)
                rec = {'variant': v, 'line': n, 'try': tag, 'ok': ok, 'why': why, 'heard': h['text'], 'dur': round(len(p) / sr, 2)}
                if prev is None or (not prev['ok'] and ok):
                    results[key] = rec; save(OUT / f'gemini_{n}_{v}.wav', p, sr)
                LOG['checks'].setdefault('pieces', []).append(rec)
    LOG['final'] = sorted(results.values(), key=lambda r: (r['line'], r['variant']))
    LOG['total_s'] = round(time.time() - t0, 1); LOG['budget'] = budget
    (OUT / 'times.json').write_text(json.dumps(LOG, indent=1, ensure_ascii=False))
    print(f"requests {LOG['requests']} / budget {budget}, api {LOG['api']}, {LOG['total_s']} s")

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'lines': lines(int(sys.argv[2]))
    elif mode == 'labels':
        import numpy as np, soundfile as sf
        from kokoro import KPipeline
        pipe = KPipeline(lang_code='a')
        for nm, text in json.loads(os.environ['LABELS']).items():
            a = np.concatenate([x.numpy() if hasattr(x, 'numpy') else x for _, _, x in pipe(text, voice='af_heart')]); sf.write(OUT / f'label_{nm}.wav', a, 24000)
