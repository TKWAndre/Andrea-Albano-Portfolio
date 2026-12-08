import sys, numpy as np
from PIL import Image, ImageFilter
def grade(im, lift=0.10, contrast=0.18, sat=1.08, tone=0.035, clarity=0.35):
    a = np.asarray(im.convert('RGB')).astype(np.float32)/255
    lum = (a*[0.2126,0.7152,0.0722]).sum(-1, keepdims=True)
    # apre le ombre senza toccare le luci
    a = a + lift * (1-lum)**3 * (a*(1-a))*4
    # curva a S morbida
    a = a + contrast * (a-0.5) * (1 - (2*a-1)**2)
    lum = (a*[0.2126,0.7152,0.0722]).sum(-1, keepdims=True)
    # saturazione
    a = lum + (a-lum)*sat
    # split tone: ombre fredde, luci appena calde
    sh = (1-lum)**2; hi = lum**2
    a[...,0] += -tone*sh[...,0]*0.9 + tone*hi[...,0]*0.8
    a[...,1] +=  tone*sh[...,0]*0.15 + tone*hi[...,0]*0.3
    a[...,2] +=  tone*sh[...,0]*1.0 - tone*hi[...,0]*0.7
    out = Image.fromarray((a.clip(0,1)*255+0.5).astype(np.uint8))
    if clarity: out = out.filter(ImageFilter.UnsharpMask(radius=2, percent=int(clarity*100), threshold=2))
    return out
if __name__ == '__main__':
    src, dst = sys.argv[1:3]
    im = Image.open(src); g = grade(im)
    g.save(dst, quality=int(sys.argv[3]) if len(sys.argv)>3 else 86, method=6)
