# tools/cloud/tts_test.py — voice_test_1: free/cheap TTS engines on the GitHub runner (CPU). Runs inside tools/cloud/tts_test.yml.
#   python tools/cloud/tts_test.py kokoro|chatterbox|labels  → out/tts/<engine>_<line>_<variant>.wav + out/tts/times_<engine>.json
# Kokoro-82M (Apache 2.0): 5 lines × 2 voices. Chatterbox (MIT): lines 2, 3, 5 × exaggeration 0.3 / 0.8 × (default voice, cloned sample).
# labels: short spoken announcements «N — engine — line» (Kokoro) for compare.mp3.
import json, os, sys, time, base64, subprocess, pathlib

OUT = pathlib.Path('out/tts'); OUT.mkdir(parents=True, exist_ok=True)
LINES = {
    1: "Next contestants... Norway... and SWEDEN! Come on down!",
    2: "WHAT?! That's MY side!",
    3: "Finders keepers! Ha-ha-ha!",
    4: "Boooo! ... Ooooh!",
    5: "I'm NORWEDEN! Look at my flag!",
}

def save(path, audio, sr):
    import soundfile as sf
    sf.write(str(path), audio, sr)

def kokoro():
    from kokoro import KPipeline
    import numpy as np
    t0 = time.time(); pipe = KPipeline(lang_code='a'); load = time.time() - t0
    voices = {'A': 'am_puck', 'B': 'am_fenrir'}   # A: upbeat male (host), B: another male (countries)
    times = {'load_s': round(load, 1), 'voices': voices, 'items': []}
    for n, text in LINES.items():
        for v, vid in voices.items():
            t = time.time(); chunks = [a for _, _, a in pipe(text, voice=vid, speed=1.0)]
            audio = np.concatenate([c.numpy() if hasattr(c, 'numpy') else c for c in chunks]); dt = time.time() - t
            save(OUT / f'kokoro_{n}_{v}.wav', audio, 24000)
            times['items'].append({'file': f'kokoro_{n}_{v}.wav', 'gen_s': round(dt, 2), 'audio_s': round(len(audio) / 24000, 2)})
            print('kokoro', n, v, round(dt, 2), flush=True)
    json.dump(times, open(OUT / 'times_kokoro.json', 'w'), indent=1)

def chatterbox():
    import torch, torchaudio
    from chatterbox.tts import ChatterboxTTS
    torch.set_num_threads(os.cpu_count() or 4)
    t0 = time.time(); model = ChatterboxTTS.from_pretrained(device='cpu'); load = time.time() - t0
    sample = None
    b64 = os.environ.get('SAMPLE_B64', '').strip()
    if b64:
        raw = pathlib.Path('/tmp/sample.ogg'); raw.write_bytes(base64.b64decode(b64))
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(raw), '-ar', '24000', '-ac', '1', '/tmp/sample.wav'], check=True); sample = '/tmp/sample.wav'
    times = {'load_s': round(load, 1), 'threads': torch.get_num_threads(), 'items': []}
    for n in (2, 3, 5):
        for vname, prompt in (('def', None), ('clone', sample)):
            if vname == 'clone' and not prompt: continue
            for ex in (0.3, 0.8):
                t = time.time()
                wav = model.generate(LINES[n], audio_prompt_path=prompt, exaggeration=ex, cfg_weight=0.5 if ex < .5 else 0.3) if prompt else \
                      model.generate(LINES[n], exaggeration=ex, cfg_weight=0.5 if ex < .5 else 0.3)
                dt = time.time() - t; f = f'chatterbox_{n}_{vname}_ex{int(ex * 10)}.wav'
                torchaudio.save(str(OUT / f), wav, model.sr)
                times['items'].append({'file': f, 'gen_s': round(dt, 2), 'audio_s': round(wav.shape[-1] / model.sr, 2)})
                print('chatterbox', f, round(dt, 2), flush=True)
                json.dump(times, open(OUT / 'times_chatterbox.json', 'w'), indent=1)

def labels():
    from kokoro import KPipeline
    import numpy as np
    pipe = KPipeline(lang_code='a'); items = {}
    for n in LINES:
        for v, nm in (('A', 'voice Puck'), ('B', 'voice Fenrir')): items[f'kokoro_{n}_{v}'] = f'Kokoro, {nm}, line {n}.'
        items[f'eleven_{n}'] = f'Eleven Labs, line {n}.'
    for n in (2, 3, 5):
        for vname, nm in (('def', 'default voice'), ('clone', 'cloned voice')):
            for ex in (3, 8): items[f'chatterbox_{n}_{vname}_ex{ex}'] = f'Chatterbox, {nm}, exaggeration zero point {ex}, line {n}.'
    for name, text in items.items():
        audio = np.concatenate([a.numpy() if hasattr(a, 'numpy') else a for _, _, a in pipe(text, voice='af_heart', speed=1.1)])
        save(OUT / f'label_{name}.wav', audio, 24000)

if __name__ == '__main__':
    {'kokoro': kokoro, 'chatterbox': chatterbox, 'labels': labels}[sys.argv[1]]()
