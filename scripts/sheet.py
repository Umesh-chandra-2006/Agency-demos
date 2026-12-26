"""Join screenshots side by side. python scripts/sheet.py out height name name ..."""
import sys
from pathlib import Path
from PIL import Image
S = Path(__file__).resolve().parent.parent / '.shots'
out, h, names = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(S / f'{n}.png').convert('RGB') for n in names]
ims = [i.resize((max(1, int(i.width * h / i.height)), h), Image.LANCZOS) for i in ims]
sheet = Image.new('RGB', (sum(i.width + 14 for i in ims), h), '#777'); x = 0
for i in ims: sheet.paste(i, (x, 0)); x += i.width + 14
sheet.save(S / f'{out}.png'); print(sheet.size)
