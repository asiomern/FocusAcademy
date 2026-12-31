"""
Splits the lion into two layers for DepthScene: the subject with a soft mask, and the background with the space behind the lion filled in.
Reads visual-refresh/source/hero-original.png, writes public/images/hero-{back,subject}[-phone].webp.
Needs: onnxruntime pymatting scipy opencv-python-headless pillow, and the BiRefNet general lite model as an ONNX file.
    python tools/split-lion.py <model.onnx>
"""
import sys
from pathlib import Path
import numpy as np, cv2, onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd
from pymatting import estimate_alpha_cf, estimate_foreground_ml
root = Path(__file__).resolve().parent.parent
im = Image.open(root / 'visual-refresh/source/hero-original.png').convert('RGB')
I = np.asarray(im, np.float64) / 255
s = ort.InferenceSession(sys.argv[1], providers=['CPUExecutionProvider'])
x = np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255
x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
o = 1 / (1 + np.exp(-s.run(None, {s.get_inputs()[0].name: x})[-1][0, 0]))
m = np.asarray(Image.fromarray((o * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS), float) / 255
H,W=m.shape; yy,xx=np.mgrid[0:H,0:W].astype(float)
# trimap: sure lion / sure background / a band around the mane, wider outside to catch loose hair
hard=m>.5
fg=nd.binary_erosion(m>.95,iterations=5); bg=~nd.binary_dilation(m>.05,iterations=9)
tri=np.full((H,W),.5); tri[fg]=1; tri[bg]=0
a=estimate_alpha_cf(I,tri)
# the model is clean on smooth edges; closed form adds hair. Drop specks that are not attached to the lion.
a=np.where(a<.04,0,np.where(a>.96,1,a))
lab,n=nd.label(a>.25); big=lab==np.argmax(np.bincount(lab[lab>0]))
near=nd.binary_dilation(big,iterations=6); a=np.where(near,a,0)
a=np.clip(np.maximum(a,np.clip((m-.5)*2,0,1)),0,1)
F=estimate_foreground_ml(I,a)
# background behind the lion: known where the matte is thin, filled in smoothly from the surroundings elsewhere
lionz=nd.binary_dilation(a>.03,iterations=3)
def fill(img,known):
    if min(known.shape)<4: return np.where(known[...,None]>0,img,img.sum((0,1))/max(known.sum(),1))
    h,w=known.shape; h2,w2=(h+1)//2,(w+1)//2
    k=cv2.resize(known,(w2,h2),interpolation=cv2.INTER_AREA); c=cv2.resize(img*known[...,None],(w2,h2),interpolation=cv2.INTER_AREA)
    c=np.where(k[...,None]>1e-4,c/np.maximum(k,1e-4)[...,None],0); low=fill(c,(k>1e-4).astype(float))
    up=cv2.resize(low,(w,h),interpolation=cv2.INTER_LINEAR); return img*known[...,None]+up*(1-known[...,None])
# plants in front of the body must not smear upwards into the fill
B=fill(I,(~lionz).astype(float)); B=np.where(lionz[...,None],cv2.GaussianBlur(B,(0,0),3),B)
solved=np.clip((I-a[...,None]*F)/np.maximum(1-a,.15)[...,None],0,1)
w=np.clip((.7-a)/.4,0,1)[...,None]; B=np.where(lionz[...,None],solved*w+B*(1-w),B)
# ground at the lion's own distance stays sharp, and softens gradually away from it
s=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
g=s((yy-800)/110)*s((xx-20)/230)*s((1400-xx)/240)
d=nd.distance_transform_edt(~hard)
front=s((yy-660)/60)*s((330-xx)/40)*s(1-d/95)   # blades of grass that cross the body
g=np.maximum(g,front)
A=1-(1-a)*(1-g)
S=(F*a[...,None]+I*((1-a)*g)[...,None])/np.maximum(A,1e-4)[...,None]
S=np.where(A[...,None]>.004,S,fill(S,(A>.05).astype(float))); S=np.clip(S,0,1)

# Colour under a fully clear pixel is never seen, so it is flattened to keep the file small.
rgba = np.dstack([np.where(A[..., None] > .004, S, .2), np.where(A > .004, A, 0)])
to8 = lambda v: (np.clip(v, 0, 1) * 255 + .5).astype(np.uint8)
for tag, width, q in (('', 1536, 80), ('-phone', 1280, 70)):
    size = (width, round(width * H / W))
    Image.fromarray(to8(B)).resize(size, Image.LANCZOS).save(root / f'public/images/hero-back{tag}.webp', quality=q, method=6)
    Image.fromarray(to8(rgba), 'RGBA').resize(size, Image.LANCZOS).save(root / f'public/images/hero-subject{tag}.webp', quality=q, alpha_quality=90, method=6)
