"""Firma e protegge le foto del sito (scelta di Andrea, 2026-12-02).
Per ogni .webp nelle cartelle indicate: lato lungo massimo 1600 px, scritta discreta
"© Andrea Albano" in basso a destra, copyright e autore nei dati EXIF.
I file già firmati (EXIF Copyright presente) vengono saltati: si può rilanciare dopo ogni nuovo lotto.
Uso: python3 firma.py [cartella ...]
"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R='/home/user/andrea-albano-portfolio/assets/img/'
DIRS=sys.argv[1:] or [R+'blog/giappone', R+'blog/parco-di-nara', R+'fotografia']
TXT='© Andrea Albano'; NOTE='Copyright Andrea Albano. Tutti i diritti riservati. All rights reserved.'
FONT='/usr/share/fonts/opentype/inter/Inter-Medium.otf'
if not os.path.exists(FONT): FONT=glob.glob('/usr/share/fonts/opentype/inter/Inter-*.otf')[0]
MAXS=1600
def firma(p):
    im=Image.open(p)
    ex=im.getexif()
    if ex.get(0x8298): return False
    im=im.convert('RGB')
    if max(im.size)>MAXS: im.thumbnail((MAXS,MAXS),Image.LANCZOS)
    w,h=im.size; fs=max(13,round(max(w,h)*0.0165)); f=ImageFont.truetype(FONT,fs)
    l,t,r,b=f.getbbox(TXT); m=round(max(w,h)*0.018)
    x=w-m-(r-l)-l; y=h-m-(b-t)-t
    sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).text((x,y+1),TXT,font=f,fill=150)
    sh=sh.filter(ImageFilter.GaussianBlur(fs*0.22))
    im=Image.composite(Image.new('RGB',im.size,(0,0,0)),im,sh)
    ov=Image.new('L',im.size,0); ImageDraw.Draw(ov).text((x,y),TXT,font=f,fill=205)
    im=Image.composite(Image.new('RGB',im.size,(255,255,255)),im,ov)
    e=Image.Exif(); e[0x8298]=NOTE; e[0x013B]='Andrea Albano'
    im.save(p,quality=90,method=6,exif=e.tobytes()); return True
n=0
for d in DIRS:
    for p in sorted(glob.glob(d+'/*.webp')): n+=firma(p)
print('firmate',n)
