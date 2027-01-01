"""
Copies the approved illustrations from the local folder visual-refresh to public/images, and writes src/content/previews.ts and
src/content/covers.ts from them. Run it again only when a picture is replaced. Needs Pillow.
    python tools/pack-visuals.py
The lion's two layers (hero-back, hero-subject) come from tools/split-lion.py.
"""
import base64, io, json, re, shutil
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
kit, out = root / 'visual-refresh', root / 'public/images'
scenes = [x for x in json.loads((kit / 'scene-map.json').read_text('utf8'))['images'] if x['action'] != 'preserve_real']
for x in scenes:
    for old in out.glob(f"{x['id']}-[0-9]*.webp"): old.unlink()
    for f in x['files']: shutil.copyfile(kit / f, out / Path(f).name)

# What is in each cover, and where its subject is. The file name says which lesson it belongs to.
about = json.loads((root / 'tools/covers.json').read_text('utf8'))
covers = {}
for c in json.loads((kit / 'covers/cover-map.json').read_text('utf8')):
    path = Path(c['file']).with_suffix('').parts[1:]
    name = '-'.join(('cover', *path))
    source = kit / 'covers' / c['file']
    wide = Image.open(source).width
    widths = [w for w in (508, 1200) if w < wide] + [wide]
    for old in out.glob(f'{name}-[0-9]*.webp'): old.unlink()
    for w in widths:
        file = out / f'{name}-{w}.webp'
        # The full size is the file as it was supplied. Smaller ones are made from it, never larger. 1200 is a card across a phone with three pixels to a point.
        if w == wide: shutil.copyfile(source, file)
        else: Image.open(source).convert('RGB').resize((w, round(w * Image.open(source).height / wide)), Image.LANCZOS).save(file, 'WEBP', quality=84, method=6)
    covers['/'.join(path)] = (c['title'].replace('ב-85', 'ב\u201185'), *about['/'.join(path)], widths)

def tiny(name):
    file = min(out.glob(f'{name}-[0-9]*.webp'), key=lambda p: int(p.stem.rsplit('-', 1)[1]))
    im = Image.open(file).convert('RGB'); im.thumbnail((20, 30)); b = io.BytesIO(); im.save(b, 'WEBP', quality=40, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

q = lambda s: "'" + s.replace("'", "\\'") + "'"
names = sorted([x['id'] for x in scenes] + ['back', 'camera', 'lens', 'modedial', 'ring'] + ['cover-' + k.replace('/', '-') for k in covers])
(root / 'src/content/previews.ts').write_text(
    '/** Tiny blurred previews, shown until the real picture arrives. Written by tools/pack-visuals.py. */\nexport const previews: Record<string, string> = {\n'
    + ''.join(f"  {q(n)}: {q(tiny(n))},\n" for n in names) + '}\n', 'utf8', newline='\n')
(root / 'src/content/covers.ts').write_text(
    '/** The cover of every chapter and lesson: what is in it, the part that must stay in frame, and the widths that exist. Written by tools/pack-visuals.py from tools/covers.json. */\n'
    'export const covers = {\n' + ''.join(f"  {q(k)}: {{ title: {q(t)}, alt: {q(a)}, focus: {q(f)}, widths: {w} }},\n" for k, (t, a, f, w) in covers.items())
    + '} as const\n', 'utf8', newline='\n')
print(len(scenes), 'scenes,', len(covers), 'covers')
