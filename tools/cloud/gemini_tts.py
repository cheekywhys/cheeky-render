# tools/cloud/gemini_tts.py — voice_test_2: Gemini TTS (Google) in the GitHub cloud. Key: env GEMINI_API_KEY (repo secret), never printed.
#   python gemini_tts.py models   → out/gem/models.json (TTS models this key sees) — picks the newest flash TTS
#   python gemini_tts.py lines    → out/gem/<name>.wav (24 kHz mono) + out/gem/times.json (per request: seconds, HTTP code, error text without the key)
#   python gemini_tts.py labels   → out/gem/label_<name>.wav (Kokoro af_heart, the same announcer as voice_test_1)
import json, os, sys, time, base64, wave, pathlib, urllib.request, urllib.error, re

OUT = pathlib.Path('out/gem'); OUT.mkdir(parents=True, exist_ok=True)
API = 'https://generativelanguage.googleapis.com/v1beta'
KEY = os.environ.get('GEMINI_API_KEY', '').strip().lstrip('﻿')   # the secret was set from PowerShell with a BOM — it breaks the HTTP header
LINES = {1: "Next contestants… Norway… and SWEDEN! Come on down!", 2: "WHAT?! That's MY side!", 3: "Finders keepers! Ha-ha-ha!",
         4: "Boooo! … Ooooh!", 5: "I'm NORWEDEN! Look at my flag!"}
HOST = [('hostA', 'Puck'), ('hostB', 'Sadachbia')]
HOST_STYLE = 'Say like an excited TV game-show host, big and warm: '
COUNTRY = [('ctrA', 'Charon', 'Say it outraged and indignant, shouting: '), ('ctrB', 'Zephyr', 'Shout it with pure joy, very excited: '),
           ('ctrC', 'Algenib', 'Say it sly and mocking, with a smirk: '), ('ctrD', 'Leda', 'Say it scared and nervous, voice shaking: ')]

def req(path, body=None):
    r = urllib.request.Request(f'{API}/{path}', data=json.dumps(body).encode() if body else None,
                               headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=180) as f: return 200, json.loads(f.read())
    except urllib.error.HTTPError as e:
        txt = e.read().decode('utf-8', 'replace'); return e.code, txt.replace(KEY, '***') if KEY else txt

def pick_model():
    code, j = req('models?pageSize=200')
    tts = [m['name'].split('/')[-1] for m in (j.get('models', []) if code == 200 else []) if 'tts' in m['name']]
    (OUT / 'models.json').write_text(json.dumps({'code': code, 'tts': tts}, indent=1))
    def ver(n): m = re.search(r'gemini-(\d+(?:\.\d+)?)', n); return float(m.group(1)) if m else 0
    flash = sorted([n for n in tts if 'flash' in n], key=lambda n: (ver(n), 'preview' not in n), reverse=True)
    return flash[0] if flash else 'gemini-2.5-flash-preview-tts'

def save(name, pcm):
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
    return len(pcm) / 2 / 24000

def tts(model, name, text, voice=None, multi=None, log=None):
    cfg = {'multiSpeakerVoiceConfig': {'speakerVoiceConfigs': [{'speaker': s, 'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': v}}} for s, v in multi]}} if multi \
        else {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}
    body = {'contents': [{'parts': [{'text': text}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': cfg}}
    for attempt in range(6):
        t0 = time.time(); code, j = req(f'models/{model}:generateContent', body); dt = round(time.time() - t0, 2)
        if code == 200:
            try:
                part = j['candidates'][0]['content']['parts'][0]['inlineData']
                sec = save(name, base64.b64decode(part['data']))
                log.append({'name': name, 'voice': voice or multi, 'gen_s': dt, 'audio_s': round(sec, 2), 'code': 200, 'mime': part.get('mimeType'), 'usage': j.get('usageMetadata')}); return True
            except Exception as e:
                log.append({'name': name, 'code': 200, 'error': f'no audio: {e}', 'finish': (j.get('candidates') or [{}])[0].get('finishReason')}); return False
        err = j if isinstance(j, str) else json.dumps(j)
        entry = {'name': name, 'code': code, 'gen_s': dt, 'error': err[:1500]}
        if code == 429:   # rate limit: wait the retry delay the API names, then try again (the text shows the free-tier quota)
            m = re.search(r'"retryDelay":\s*"(\d+)s"', err); wait = int(m.group(1)) + 2 if m else 30
            entry['retry_after_s'] = wait; log.append(entry)
            if 'PerDay' in err and attempt >= 1: return False
            time.sleep(wait); continue
        log.append(entry); return False
    return False

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'models': print(pick_model())
    elif mode == 'lines':
        model = sys.argv[2] if len(sys.argv) > 2 else pick_model(); log = []; t0 = time.time()
        jobs = []   # order = priority (if the daily free limit runs out, the most useful ones are done)
        for n in (1, 2, 3, 5): jobs.append((f'gemini_{n}_{HOST[0][0]}', HOST_STYLE + LINES[n], HOST[0][1], None))
        for n in (2, 3, 5):
            for nm, v, st in COUNTRY: jobs.append((f'gemini_{n}_{nm}', st + LINES[n], v, None))
        jobs.append(('gemini_4_crowd', 'A whole studio audience booing loudly together, then gasping in amazement: Boooo! … Ooooh!', 'Zephyr', None))
        jobs.append(('gemini_4_duo', 'TTS the following conversation between Crowd1 and Crowd2, a rowdy studio audience:\nCrowd1: Boooo!\nCrowd2: Boooo!\nCrowd1: Ooooh!\nCrowd2: Ooooh!',
                     None, [('Crowd1', 'Charon'), ('Crowd2', 'Leda')]))
        for n in (1, 2, 3, 4, 5): jobs.append((f'gemini_{n}_{HOST[1][0]}', HOST_STYLE + LINES[n], HOST[1][1], None))
        jobs.append(('gemini_4_hostA', HOST_STYLE + LINES[4], HOST[0][1], None))
        for name, text, voice, multi in jobs: tts(model, name, text, voice, multi, log)
        (OUT / 'times.json').write_text(json.dumps({'model': model, 'total_s': round(time.time() - t0, 1), 'items': log}, indent=1))
    elif mode == 'labels':
        import numpy as np, soundfile as sf
        from kokoro import KPipeline
        pipe = KPipeline(lang_code='a'); names = json.loads(sys.argv[2])
        for nm, text in names.items():
            a = np.concatenate([x.numpy() if hasattr(x, 'numpy') else x for _, _, x in pipe(text, voice='af_heart')]); sf.write(OUT / f'label_{nm}.wav', a, 24000)
