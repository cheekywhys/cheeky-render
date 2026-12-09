# tools/cloud/voices_fusion.py — long_fusion_1 country voices, run in the GitHub cloud (never on the laptop).
#   python voices_fusion.py samples <kokoro voices, comma-separated>   → out/samples/<voice>.wav  (≈9 s each: the timbres Chatterbox clones; Kokoro is Apache 2.0)
#   python voices_fusion.py warm                                        → downloads the Chatterbox model into the HF cache (no generation)
#   python voices_fusion.py lines <shard> <of>                          → out/lines/<name>.wav for every line i with i % of == shard, + out/lines/times_<shard>.json
#   python voices_fusion.py whisper                                     → (run with the faster-whisper venv) worker: stdin JSON {"path"} per line → stdout JSON {"text","words","dur"}
# Lines come from env LINES_B64 = base64 JSON [{name, text, voice, ex, cfg}]; `voice` = a Kokoro voice whose sample is the clone prompt.
# AUTO-CHECK (09.12): every take is transcribed by Whisper (faster-whisper small.en, separate venv FW_PY) and compared with the text;
#   wrong words or a cut end → a new take (new seed; the 3rd try calmer), at most TRIES; the best try is kept, the result goes to times_<shard>.json.
import json, os, re, sys, time, base64, pathlib, difflib, subprocess

SAMPLE_TEXT = ("Hello everyone, and welcome to the show! I am so excited to be here today. "
               "This is going to be big, really big. Come on, let's have some fun together!")
TRIES = int(os.environ.get('TRIES', '3'))
WHISPER_MODEL = os.environ.get('WHISPER_MODEL', 'small.en')
# shouts that Whisper writes any way it likes (oh / ooh / whee / ha ha / hmm) — not required words
INTERJ = re.compile(r'^(o+h*|o+o+h+|whe+|wo+|ha+|hah?|ha-ha.*|hn+g*h*|h+m+|u+h+|a+h+|ja|ya+h?|yeah|yes)$')

def samples(voices):
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    out = pathlib.Path('out/samples'); out.mkdir(parents=True, exist_ok=True)
    pipes, times = {}, {}
    for v in voices:
        lang = 'b' if v[0] == 'b' else 'a'
        if lang not in pipes: pipes[lang] = KPipeline(lang_code=lang)
        t0 = time.time()
        audio = np.concatenate([a.numpy() if hasattr(a, 'numpy') else a for _, _, a in pipes[lang](SAMPLE_TEXT, voice=v, speed=1.0)])
        sf.write(out / f'{v}.wav', audio, 24000); times[v] = [round(time.time() - t0, 2), round(len(audio) / 24000, 2)]
    (out / 'times_samples.json').write_text(json.dumps(times, indent=1))

def model():
    import torch
    from chatterbox.tts import ChatterboxTTS
    torch.set_num_threads(os.cpu_count() or 4)
    return ChatterboxTTS.from_pretrained(device='cpu')

# ---------- Whisper worker (faster-whisper venv; never imports torch) ----------
def whisper_worker():
    from faster_whisper import WhisperModel
    m = WhisperModel(WHISPER_MODEL, device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 4, download_root=os.environ.get('FW_MODELS'))
    print(json.dumps({'ready': True}), flush=True)
    for line in sys.stdin:
        q = json.loads(line)
        segs, info = m.transcribe(q['path'], language='en', beam_size=5, word_timestamps=True, vad_filter=False,
                                  condition_on_previous_text=False, initial_prompt=q.get('prompt'))
        words = [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2), 'p': round(w.probability, 2)} for s in segs for w in (s.words or [])]
        print(json.dumps({'text': ' '.join(w['w'] for w in words), 'words': words, 'dur': round(info.duration, 2)}), flush=True)

class Whisper:
    def __init__(self):
        py = os.environ.get('FW_PY')
        self.p = subprocess.Popen([py, os.path.abspath(__file__), 'whisper'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1) if py else None
        if self.p: json.loads(self.p.stdout.readline())   # waits for the model
    def __call__(self, path, prompt=None):
        if not self.p: return None
        self.p.stdin.write(json.dumps({'path': str(path), 'prompt': prompt}) + '\n'); self.p.stdin.flush()
        return json.loads(self.p.stdout.readline())

def norm_words(s):
    s = s.lower().replace('’', "'").replace('-', ' ')
    import unicodedata
    s = ''.join(ch for ch in unicodedata.normalize('NFD', s) if unicodedata.category(ch) != 'Mn')   # Côte → Cote
    O = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
    T = ' ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
    def words(n): return O[n] if n < 20 else T[n // 10] + (' ' + O[n % 10] if n % 10 else '') if n < 100 else O[n // 100] + ' hundred' + (' ' + words(n % 100) if n % 100 else '') if n < 1000 else str(n)
    s = re.sub(r'(\d+)\s*\.\s*(\d+)', lambda m: f" {words(int(m.group(1)))} point {' '.join(O[int(d)] for d in m.group(2))} ", s)
    s = re.sub(r'\d+', lambda m: ' ' + words(int(m.group())) + ' ', s)   # Whisper writes «39 million» for «Thirty-nine million»
    return [re.sub(r'(.)\1+', r'\1', w) for w in re.findall(r"[a-z0-9']+", s)]   # «ooooh» → «oh», «TEN» → «ten»

def judge(text, heard, dur):
    """→ (ok, score 0..1, reason). ok = every required word heard (fuzzy ≥ .75) and the LAST required word heard, and it is not at the very end of a cut take."""
    want = norm_words(text); req = [w for w in want if not INTERJ.match(w)]
    if heard is None: return True, 1.0, 'no whisper'
    got = norm_words(heard['text'])
    if not req:   # a pure shout (Ooooh!, Wheee!, Ha-ha-ha!) — only «not empty, not words of another phrase»
        extra = [w for w in got if not INTERJ.match(w)]
        return (len(extra) <= 1), (1.0 if not extra else .5), ('shout only' if not extra else f'extra words: {" ".join(extra)}')
    sim = lambda a, b: difflib.SequenceMatcher(None, a, b).ratio()
    hits = [max([sim(w, g) for g in got] or [0]) for w in req]
    miss = [w for w, h in zip(req, hits) if h < .75]
    score = sum(hits) / len(hits)
    # cut: the last word of the take ends at the very end of the audio (Chatterbox stopped mid-word)
    last = heard['words'][-1] if heard['words'] else None
    cut = bool(last and heard['dur'] - last['e'] < .03 and last['p'] < .5)
    if miss: return False, score, 'missing: ' + ' '.join(miss)
    extra = [g for g in got if not INTERJ.match(g) and max(sim(g, w) for w in want) < .75]
    if len(req) <= 2 and extra: return False, score, 'extra words: ' + ' '.join(extra)   # «Flatply! Finally!» for «Finally!»
    if hits[-1] < .75: return False, score, 'last word missing (cut?)'
    if cut: return False, score, f'cut at the end (last word «{last["w"]}» p={last["p"]})'
    return True, score, 'ok'

def lines(shard, of):
    import torch, torchaudio
    L = json.loads(base64.b64decode(os.environ['LINES_B64']).decode('utf-8'))
    out = pathlib.Path('out/lines'); out.mkdir(parents=True, exist_ok=True); tries_dir = out / 'tries'; tries_dir.mkdir(exist_ok=True)
    t0 = time.time(); m = model(); load = round(time.time() - t0, 1)
    t0 = time.time(); asr = Whisper(); wload = round(time.time() - t0, 1)
    items = []
    for i, x in enumerate(L):
        if i % of != shard: continue
        t1 = time.time(); tries = []
        for k in range(TRIES):
            torch.manual_seed(1000 * i + 17 * k + int(x.get('seed', 0)))
            ex, cfg = x.get('ex', .75), x.get('cfg', .35)
            if k == 2: ex, cfg = max(.3, ex - .2), min(.7, cfg + .2)   # 3rd try: calmer and closer to the text
            # a 1–2-word line (Finally!) is what Chatterbox breaks most: from the 2nd try it says the line TWICE and the first one is cut out by Whisper's word times
            want = [w for w in norm_words(x['text']) if not INTERJ.match(w)]; dbl = k >= 1 and 0 < len(want) <= 2
            wav = m.generate(x['text'] + ' ' + x['text'] if dbl else x['text'], audio_prompt_path=f"samples/{x['voice']}.wav", exaggeration=ex, cfg_weight=cfg)
            f = tries_dir / f"{x['name']}_t{k + 1}.wav"; torchaudio.save(str(f), wav, m.sr)
            # only the NAMES of the line go to Whisper as a hint (made-up countries like «Norweden»); the rest must be heard on its own
            names = list(dict.fromkeys(w.capitalize() for w in re.findall(r"[A-Za-z]+", x['text'])[1:] if w[0].isupper() and len(w) > 3))
            hint = ', '.join(names) + '.' if names else None
            heard = asr(f, hint)
            if dbl and heard and heard['words']:
                hw, n, first, span = heard['words'], 0, None, None
                for wi, w in enumerate(hw):   # the LAST clean copy (09.12: «GOAL! GOAL!» ×2 — the first copy cut into the 3rd «goal» → «Goal. Goal g-»;
                    # the last one ends with the take itself, no cut at its end); a garbled word restarts the search
                    if difflib.SequenceMatcher(None, (norm_words(w['w']) or [''])[0], want[n]).ratio() >= .75:
                        if n == 0: first = wi
                        n += 1
                        if n == len(want): span = (first, wi); n = 0
                    else: n = 0
                if span:   # keep from the middle of the gap before it to the middle of the gap after it
                    a, b = span
                    s0 = (hw[a - 1]['e'] + hw[a]['s']) / 2 if a > 0 else 0.0
                    s1 = (hw[b]['e'] + hw[b + 1]['s']) / 2 + .05 if b + 1 < len(hw) else wav.shape[-1] / m.sr
                    wav = wav[..., int(max(0, s0 - .03) * m.sr):int(min(wav.shape[-1] / m.sr, s1) * m.sr)]; torchaudio.save(str(f), wav, m.sr); heard = asr(f, hint)
            ok, score, why = judge(x['text'], heard, wav.shape[-1] / m.sr)
            if not ok and x.get('alt'):   # the on-screen text is a 2nd reference («Côte d'Ivoire» vs the voice text «Coat de Vwar»)
                ok2, score2, why2 = judge(x['alt'], heard, wav.shape[-1] / m.sr)
                if ok2 or score2 > score: ok, score, why = ok2, score2, why2
            if dbl: why += ' [said twice, first copy cut]'
            tries.append({'try': k + 1, 'ex': ex, 'cfg': cfg, 'audio_s': round(wav.shape[-1] / m.sr, 2), 'heard': heard and heard['text'], 'ok': ok, 'score': round(score, 2), 'why': why, 'file': f})
            if ok: break
        best = next((t for t in tries if t['ok']), None) or max(tries, key=lambda t: (t['score'], t['audio_s']))
        (out / f"{x['name']}.wav").write_bytes(best['file'].read_bytes())
        for t in tries: t['file'] = t['file'].name
        items.append({'name': x['name'], 'text': x['text'], 'gen_s': round(time.time() - t1, 2), 'audio_s': best['audio_s'], 'ok': best['ok'],
                      'used_try': best['try'], 'heard': best['heard'], 'why': best['why'], 'tries': tries})
        print(f"{x['name']}: {'OK' if best['ok'] else 'PROBLEM'} after {len(tries)} tries — heard «{best['heard']}» ({best['why']})", flush=True)
    (out / f'times_{shard}.json').write_text(json.dumps({'shard': shard, 'load_s': load, 'whisper_load_s': wload, 'cpu': os.cpu_count(), 'items': items}, indent=1))

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'samples': samples(sys.argv[2].split(','))
    elif mode == 'warm': t0 = time.time(); model(); print('model load s', round(time.time() - t0, 1))
    elif mode == 'whisper': whisper_worker()
    elif mode == 'whisper_warm':
        from faster_whisper import WhisperModel; t0 = time.time(); WhisperModel(WHISPER_MODEL, device='cpu', compute_type='int8', download_root=os.environ.get('FW_MODELS')); print('whisper load s', round(time.time() - t0, 1))
    elif mode == 'lines': lines(int(sys.argv[2]), int(sys.argv[3]))
