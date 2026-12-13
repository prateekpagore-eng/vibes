"""Render each narration line with Kokoro (open-weight TTS) and report durations.

usage: python make_voiceover.py script.json model.onnx voices.bin out_dir
"""
import json, sys, os
import soundfile as sf
from kokoro_onnx import Kokoro

script, model, voices, out = sys.argv[1:5]
cfg = json.load(open(script))
k = Kokoro(model, voices)
os.makedirs(out, exist_ok=True)
for line in cfg["lines"]:
    audio, sr = k.create(line["text"], voice=cfg["voice"], speed=cfg["speed"], lang="en-us")
    sf.write(os.path.join(out, f"{line['id']}.wav"), audio, sr)
    dur = len(audio) / sr
    print(f"{line['id']:8s} at {line['at']:5d}  {dur:4.2f}s  ends ~{line['at'] + dur * 30:6.0f}")
