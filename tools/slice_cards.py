"""Cut tarot cards out of generated sheets: find each card's ivory border inside an
approximate box, keep only the engraved art inside it, and crop that to 2:3.
Usage: python3 tools/slice_cards.py <sheets_dir> <out_dir>"""
import sys, os
import numpy as np
from PIL import Image

# approximate boxes, measured on a 900px preview of each 2048px sheet
SHEETS = {
 'arc1.png': {'wanderer': (30,10,290,330), 'prophet': (312,10,568,330), 'crown': (590,10,842,330),
              'wedding': (30,340,290,665), 'tower': (312,340,568,665), 'founder': (590,340,842,665)},
 'arc2.png': {'dove': (30,30,248,372), 'rat': (280,30,494,372), 'dragon': (525,30,742,372),
              'scholar': (30,405,248,880), 'harvest': (280,405,494,880), 'night': (525,405,742,712)},
 'arc3.png': {'comet': (20,28,265,380), 'usurper': (300,28,553,380), 'horde': (597,28,862,380),
              'schism': (20,407,265,880)},
 'arc4.png': {'wild': (18,52,255,395), 'wonder': (262,52,484,395), 'back': (486,52,712,395),
              'voyage': (16,428,255,880), 'oath': (290,428,540,880)},
 # plates for the introduction, prophecies and the book of Fate
 'plates.png': {'watch': (31,30,230,321), 'omens': (253,30,461,321), 'thread': (487,30,683,321),
                'prophecy': (31,357,230,647), 'fate': (264,357,464,647), 'gift': (489,357,683,647)},
}
# sheets whose colour is pulled toward the arcana's ink, ivory and gold, keeping only the red thread
TONE = {'plates.png'}
def tone(img):
    hsv = np.asarray(img.convert('HSV')).astype(np.float32)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    red = ((h < 14) | (h > 238)) & (s > 110)
    s2 = np.where(red, s, s * .32)
    h2 = np.where(red, h, 30.0)
    out = Image.fromarray(np.dstack([h2, s2, v]).clip(0, 255).astype(np.uint8), 'HSV').convert('RGB')
    a = np.asarray(out).astype(np.float32)
    a = a * np.array([1.0, .96, .86]) + np.array([4, 2, 0])
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def inner(card):
    a = np.asarray(card).astype(np.float32)
    ivory = (a.min(2) > 168) & (a.max(2) - a.min(2) < 60)
    h, w = ivory.shape
    def edge(frac):
        # walk in from the edge: through the dark gap, across the border, stop where the art starts
        n = len(frac); i = 0
        while i < n and frac[i] < .55: i += 1
        while i < n and frac[i] >= .45: i += 1
        return min(i + 3, n - 1)
    rows, cols = ivory.mean(1), ivory.mean(0)
    t = edge(rows); b = h - edge(rows[::-1]); l = edge(cols); r = w - edge(cols[::-1])
    return t, b, l, r
def main(src, out):
    for sheet, cards in SHEETS.items():
        if not os.path.exists(os.path.join(src, sheet)): continue
        im = Image.open(os.path.join(src, sheet)).convert('RGB'); k = im.width / 900
        for name, (x0, y0, x1, y1) in cards.items():
            card = im.crop((int(x0*k), int(y0*k), int(x1*k), int(y1*k)))
            t, b, l, r = inner(card); art = card.crop((l, t, r, b)); w, h = art.size
            if w / h > 2/3:
                nw = int(h * 2/3); art = art.crop(((w-nw)//2, 0, (w-nw)//2 + nw, h))
            else:
                nh = int(w * 3/2); g = np.asarray(art.convert('L')).astype(np.float32)
                prof = g.mean(1); cy = int((prof * np.arange(h)).sum() / max(prof.sum(), 1))
                top = max(0, min(h - nh, cy - nh//2)); art = art.crop((0, top, w, top + nh))
            art = art.resize((300, 450), Image.LANCZOS)
            if sheet in TONE: art = tone(art)
            art.save(os.path.join(out, name + '.jpg'), quality=86)
            print(name, (l, t, r, b), art.size)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
