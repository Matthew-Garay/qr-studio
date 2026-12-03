# Une los fotogramas de scripts/demo-gif.js en un GIF animado.
# Uso: python scripts/demo-gif.py <carpeta de fotogramas> <salida.gif>
import json
import os
import sys

from PIL import Image

frames_dir, out = sys.argv[1], sys.argv[2]
with open(os.path.join(frames_dir, "frames.json"), encoding="utf-8") as f:
    frames = json.load(f)

images = []
durations = []
for fr in frames:
    im = Image.open(fr["file"]).convert("RGB")
    images.append(im.quantize(colors=128, method=Image.Quantize.MEDIANCUT))
    durations.append(fr["ms"])

images[0].save(
    out,
    save_all=True,
    append_images=images[1:],
    duration=durations,
    loop=0,
    optimize=True,
    disposal=2,
)
print("GIF:", out, os.path.getsize(out) // 1024, "KB")
