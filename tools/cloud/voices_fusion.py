# tools/cloud/voices_fusion.py — long_fusion_1 country voices, run in the GitHub cloud (never on the laptop).
#   python voices_fusion.py samples <kokoro voices, comma-separated>   → out/samples/<voice>.wav  (≈9 s each: the timbres Chatterbox clones; Kokoro is Apache 2.0)
#   python voices_fusion.py warm                                        → downloads the Chatterbox model into the HF cache (no generation)
#   python voices_fusion.py lines <shard> <of>                          → out/lines/<name>.wav for every line i with i % of == shard, + out/lines/times_<shard>.json
# Lines come from env LINES_B64 = base64 JSON [{name, text, voice, ex, cfg}]; `voice` = a Kokoro voice whose sample is the clone prompt.
import json, os, sys, time, base64, pathlib

SAMPLE_TEXT = ("Hello everyone, and welcome to the show! I am so excited to be here today. "
               "This is going to be big, really big. Come on, let's have some fun together!")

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

def lines(shard, of):
    import torchaudio
    L = json.loads(base64.b64decode(os.environ['LINES_B64']).decode('utf-8'))
    out = pathlib.Path('out/lines'); out.mkdir(parents=True, exist_ok=True)
    t0 = time.time(); m = model(); load = round(time.time() - t0, 1)
    items = []
    for i, x in enumerate(L):
        if i % of != shard: continue
        t1 = time.time()
        wav = m.generate(x['text'], audio_prompt_path=f"samples/{x['voice']}.wav", exaggeration=x.get('ex', .75), cfg_weight=x.get('cfg', .35))
        torchaudio.save(str(out / f"{x['name']}.wav"), wav, m.sr)
        items.append({'name': x['name'], 'gen_s': round(time.time() - t1, 2), 'audio_s': round(wav.shape[-1] / m.sr, 2)})
    (out / f'times_{shard}.json').write_text(json.dumps({'shard': shard, 'load_s': load, 'cpu': os.cpu_count(), 'items': items}, indent=1))

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'samples': samples(sys.argv[2].split(','))
    elif mode == 'warm': t0 = time.time(); model(); print('model load s', round(time.time() - t0, 1))
    elif mode == 'lines': lines(int(sys.argv[2]), int(sys.argv[3]))
