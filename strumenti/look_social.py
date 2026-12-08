# Look per i social (2026-12-04): caldo d'autunno, contrasto deciso, colori vivi senza esagerare, vignetta leggera.
import numpy as np
from PIL import Image, ImageFilter
W=np.array([0.2126,0.7152,0.0722],np.float32)
def look(im, contrast=0.32, vib=0.45, warm=0.035, tone=0.045, fade=0.035, vign=0.22, clarity=45):
    a=np.asarray(im.convert('RGB')).astype(np.float32)/255
    lum=(a*W).sum(-1,keepdims=True)
    lo,hi=np.percentile(lum,0.5),np.percentile(lum,99.6)
    a=((a-lo)/max(hi-lo,1e-3)).clip(0,1)
    a=a+contrast*(a-0.5)*(1-(2*a-1)**2)
    lum=(a*W).sum(-1,keepdims=True)
    s=a.max(-1,keepdims=True)-a.min(-1,keepdims=True)
    a=lum+(a-lum)*(1+vib*(1-s)**2)
    a[...,0]*=1+warm; a[...,1]*=1+warm*0.35; a[...,2]*=1-warm
    lum=(a*W).sum(-1,keepdims=True); sh=(1-lum).clip(0,1)**2; hl=lum.clip(0,1)**2
    a[...,0]+=-tone*sh[...,0]*0.8+tone*hl[...,0]*0.6
    a[...,1]+= tone*sh[...,0]*0.25+tone*hl[...,0]*0.25
    a[...,2]+= tone*sh[...,0]*0.9-tone*hl[...,0]*0.6
    a=fade+a.clip(0,1)*(1-fade)
    h,w=a.shape[:2]; y,x=np.ogrid[-1:1:h*1j,-1:1:w*1j]; r=np.sqrt(x*x+y*y)/1.414
    a=a*(1-vign*(r**2.2))[...,None]
    out=Image.fromarray((a.clip(0,1)*255+0.5).astype(np.uint8))
    return out.filter(ImageFilter.UnsharpMask(radius=3,percent=clarity,threshold=3))
