"""Crop the phone-screenshot bars off the book cover image."""
from PIL import Image

SRC = r'C:\Users\ELLIOT\moledecc-ticketing\public\images\cover book.jpeg'
DST = r'C:\Users\ELLIOT\moledecc-ticketing\public\images\cover-book.png'

img = Image.open(SRC).convert('RGB')
W, H = img.size
gray = img.convert('L')
px = gray.load()

n = W // 4
rows = [sum(px[x, y] for x in range(0, W, 4)) / n for y in range(H)]
frac = [sum(1 for x in range(0, W, 4) if px[x, y] > 80) / n for y in range(H)]

# top: first row that is mostly bright (cover's white margin)
top = next(y for y in range(H) if frac[y] > 0.5)
# bottom: last row whose mean is above the black toolbar
bot = next(y for y in range(H - 1, -1, -1) if rows[y] > 35)

img.crop((0, top, W, bot + 1)).save(DST)
print('saved', DST, (W, bot + 1 - top), 'from', (W, H))
