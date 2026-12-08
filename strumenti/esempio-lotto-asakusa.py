import sys, glob
sys.path.insert(0, '/mnt/project-files/andrea-albano/blog-strumenti/')
import numpy as np
from PIL import Image, ImageOps
from grade import grade

U = '/mnt/project-files/andrea-albano/originali/'
D = '/home/user/andrea-albano-portfolio/assets/img/blog/giappone/'
P = '/tmp/claude-0/media/'

def load(k):
    return ImageOps.exif_transpose(Image.open(glob.glob(U + k + '*')[0])).convert('RGB')

def desat_hi(im, start=0.72, amount=0.85):
    """Toglie le macchie di colore dal cielo bianco (luci alte)."""
    a = np.asarray(im).astype(np.float32) / 255
    lum = (a * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
    w = np.clip((lum - start) / (1 - start), 0, 1) * amount
    a = a * (1 - w) + lum * w
    return Image.fromarray((a.clip(0, 1) * 255 + .5).astype(np.uint8))

def sat_reds(im, k=1.18):
    a = np.asarray(im).astype(np.float32) / 255
    lum = (a * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
    red = np.clip((a[..., 0:1] - np.maximum(a[..., 1:2], a[..., 2:3])) * 4, 0, 1)
    a = lum + (a - lum) * (1 + (k - 1) * red)
    return Image.fromarray((a.clip(0, 1) * 255 + .5).astype(np.uint8))

out = {}
# 1. Porta Hozomon: taglio in basso per togliere i volti dei passanti
g = load('73ad273f'); g = g.crop((0, 0, g.width, 1236))
g0 = g.copy()
g = sat_reds(grade(desat_hi(g, 0.75, 0.5), lift=0.20, contrast=0.26, sat=1.10, tone=0.03))
out['asakusa-hozomon'] = (g0, g)
# 2. Autoritratto sotto la pioggia
s = load('de60983c'); s0 = s.copy()
s = grade(desat_hi(s, 0.8, 0.6), lift=0.14, contrast=0.20, sat=1.05, tone=0.025)
out['asakusa-andrea-pioggia'] = (s0, s)
# 3. Nakamise: via il cielo vuoto in alto (3:4)
n = load('b860bd95'); n = n.crop((0, 643, n.width, n.height)); n0 = n.copy()
n = sat_reds(grade(desat_hi(n, 0.78, 0.5), lift=0.24, contrast=0.28, sat=1.12, tone=0.04), 1.15)
out['asakusa-nakamise'] = (n0, n)
# 4. Mappa della metro: solo la mappa
m = load('1e56a74f'); m = m.crop((52, 480, 1410, 1700)); m0 = m.copy()
m = m0  # nessun filtro: non migliora
out['tokyo-mappa-metro'] = (m0, m)
# 5. Bicchiere
c = load('02275df6'); c0 = c.copy()
c = c0  # nessun filtro: va bene com'e'
out['tokyo-caffe'] = (c0, c)

for k, (a, b) in out.items():
    b.save(D + k + '.webp', quality=88, method=6)
    W = Image.new('RGB', (a.width * 2 + 20, a.height), 'white'); W.paste(a, (0, 0)); W.paste(b, (a.width + 20, 0))
    W.thumbnail((1500, 1100)); W.save(P + 'cmp-' + k + '.jpg', quality=88)
    print(k, b.size)
# copertina dalla porta
out['asakusa-hozomon'][1].save(D + 'copertina.webp', quality=86, method=6)
