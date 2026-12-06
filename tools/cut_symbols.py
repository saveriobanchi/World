"""Cut engraved map symbols out of a generated sheet into transparent PNGs.
Boxes are measured on a 900px preview of the 2048px sheet. Ink is taken from
darkness (dark lines on white paper), so the paper becomes transparent.
Usage: python3 tools/cut_symbols.py <sheet.png> <out_dir> '<json {name:[x0,y0,x1,y1]}>' [size]"""
import sys, json, os
import numpy as np
from PIL import Image

def cut(src, out, boxes, size=256, lo=.10, span=.55):
    im = np.asarray(Image.open(src).convert('L')).astype(np.float32) / 255
    k = im.shape[1] / 900
    os.makedirs(out, exist_ok=True)
    for name, (x0, y0, x1, y1) in boxes.items():
        sub = 1 - im[int(y0*k):int(y1*k), int(x0*k):int(x1*k)]
        a = np.clip((sub - lo) / span, 0, 1)
        # trim to the ink
        yy, xx = np.where(a > .2)
        a = a[yy.min():yy.max()+1, xx.min():xx.max()+1]
        h, w = a.shape; S = max(h, w); pad = int(S * .04)
        cv = np.zeros((S + 2*pad, S + 2*pad, 4), np.float32)
        oy, ox = (S - h) // 2 + pad, (S - w) // 2 + pad
        cv[oy:oy+h, ox:ox+w, :3] = 0; cv[oy:oy+h, ox:ox+w, 3] = a
        Image.fromarray((cv * 255).astype(np.uint8), 'RGBA').resize((size, size), Image.LANCZOS).save(os.path.join(out, name + '.png'), optimize=True)
        print(name, w, h)

if __name__ == '__main__':
    cut(sys.argv[1], sys.argv[2], json.loads(sys.argv[3]), int(sys.argv[4]) if len(sys.argv) > 4 else 256)
