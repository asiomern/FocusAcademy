"""Packs the approved animations of Focus for the app. Nothing is redrawn.

    python tools/pack-mascot.py [id ...]      (needs Pillow and numpy; without ids it packs everything)

In:   mascot-animations/webp/<id>.webp        (stays on this computer, not in the repository)
Out:  public/mascot/<id>.webp                 one sheet with every second frame; the player blends between them
      public/mascot/pose/<id>.webp            one telling frame, for reduced motion and for a failed download
      public/mascot/rest.webp                 the still that is always there first
      src/mascot/clips.json                   frame count, and how to line the clip up with the others

The last frames of a clip fade back into its first one, for looping. A reaction plays once, so they are dropped.
Lining up: every clip is scaled and moved so that the feet and the height match the idle clip.
"""
import json, pathlib, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageSequence

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT, META = ROOT / 'mascot-animations/webp', ROOT / 'public/mascot', ROOT / 'src/mascot/clips.json'
SIZE, COLS, SEAM = 312, 8, 3
LOOPS = {'idle'}                      # keep the seam: it is what makes the loop smooth
POSE = {'welcome': 0, 'correct': 22, 'achievement': 40, 'course_finish': 28, 'exit': 14, 'incorrect': 28, 'lesson_finish': 42, 'lesson_start': 34,
        'loading': 28, 'outstanding': 56, 'practice': 27, 'return': 30, 'review': 28, 'smile': 30, 'streak': 28, 'struggle': 30, 'thinking': 30, 'tip': 30, 'yawn': 40}

def frames(path):
    out = []
    for f in ImageSequence.Iterator(Image.open(path)):
        f.load(); out.append((f.convert('RGBA'), f.info.get('duration') or 40))
    return out

def stance(img):
    a = np.asarray(img)[..., 3] > 60
    rows = np.where(a.sum(1) > 6)[0]; top, foot = rows[0], rows[-1] + 1
    xs = np.where(a[foot - 22:foot].any(0))[0]
    return float(top), float(foot), (xs[0] + xs[-1] + 1) / 2

def pack(id):
    meta = {}
    idle = frames(SRC / 'idle.webp')[0][0]; top0, foot0, mid0 = stance(idle)
    all_ = frames(SRC / f'{id}.webp')
    if id != 'blink' and id not in LOOPS: all_ = all_[:-SEAM]
    if len(all_) > 20: picked = [(f, 80) for f, _ in all_[::2]]
    else: picked = [(f, min(d, 80)) for f, d in all_]
    top, foot, mid = stance(all_[0][0]); k = (foot0 - top0) / (foot - top)
    # The same resting place in the box for every clip: x' = x * k + dx
    meta[id] = {'frames': len(picked), 'ms': picked[0][1], 'k': round(k, 4), 'dx': round(float(mid0 - mid * k), 2), 'dy': round(foot0 - foot * k, 2)}
    sheet = Image.new('RGBA', (SIZE * COLS, SIZE * -(-len(picked) // COLS)))
    for i, (f, _) in enumerate(picked): sheet.paste(f, (i % COLS * SIZE, i // COLS * SIZE))
    sheet.save(OUT / f'{id}.webp', quality=74, method=6, alpha_quality=80)
    def still(f, to, q=84):
        m = meta[id]; k = m['k']
        f.transform((SIZE, SIZE), Image.AFFINE, (1 / k, 0, -m['dx'] / k, 0, 1 / k, -m['dy'] / k), Image.BICUBIC).save(to, quality=q, method=6)
    if id in POSE: still(all_[POSE[id]][0], OUT / 'pose' / f'{id}.webp')
    if id == 'idle': still(all_[0][0], OUT / 'rest.webp')
    print(id.ljust(14), meta[id], f"{(OUT / f'{id}.webp').stat().st_size // 1024}KB", flush=True)
    return meta

def main(ids):
    (OUT / 'pose').mkdir(parents=True, exist_ok=True); META.parent.mkdir(exist_ok=True)
    meta = json.loads(META.read_text()) if META.exists() else {}
    with ProcessPoolExecutor(4) as pool:
        for one in pool.map(pack, ids or sorted(p.stem for p in SRC.glob('*.webp'))): meta |= one
    META.write_text(json.dumps(dict(sorted(meta.items())), indent=1) + '\n')

if __name__ == '__main__': main(sys.argv[1:])
