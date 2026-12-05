"""Generate a transparent, light-on-dark version of the logo in blue + gold."""
from PIL import Image

SRC = r'C:\Users\ELLIOT\moledecc-ticketing\public\images\ventures.jpeg'
DST = r'C:\Users\ELLIOT\moledecc-ticketing\public\images\ventures-blue.png'

LIFT = (147, 197, 253)  # brand-300 light blue — lift target for dark ink

img = Image.open(SRC).convert('RGBA')
out = []
for r, g, b, a in img.getdata():
    w = min(r, g, b)
    sat = max(r, g, b) - w
    # alpha: white-ish background fades out
    if w >= 242:
        alpha = 0
    elif w <= 195:
        alpha = 255
    else:
        alpha = int((242 - w) * 255 / 47)
    if alpha == 0:
        out.append((0, 0, 0, 0))
        continue
    lum = int(0.299 * r + 0.587 * g + 0.114 * b)
    if sat < 80:
        # greys, navies and anti-aliased edges -> light blue
        out.append((*LIFT, alpha))
    elif lum < 140:
        # darker saturated colours -> blend toward light blue
        t = lum / 140
        out.append((
            int(LIFT[0] * (1 - t) + r * t),
            int(LIFT[1] * (1 - t) + g * t),
            int(LIFT[2] * (1 - t) + b * t),
            alpha,
        ))
    else:
        # bright saturated colours (gold) keep their colour
        out.append((r, g, b, alpha))

img.putdata(out)
bbox = img.getbbox()
if bbox:
    img = img.crop(bbox)
img.save(DST)
print('saved', DST, img.size)
