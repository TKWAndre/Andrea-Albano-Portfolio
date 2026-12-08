"""Firma e protegge le foto del sito (scelta di Andrea, 2026-12-02).
Per ogni .webp nelle cartelle indicate: lato lungo massimo 1600 px, scritta discreta
"© Andrea Albano" in basso a destra, copyright e autore nei dati EXIF.
I file già firmati (EXIF Copyright presente) vengono saltati: si può rilanciare dopo ogni nuovo lotto.
Uso: python3 firma.py [cartella ...]
"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets','img')+'/'
DIRS=sys.argv[1:] or [R+'blog/giappone', R+'blog/parco-di-nara', R+'fotografia']
TXT='© Andrea Albano'; NOTE='Copyright Andrea Albano. Tutti i diritti riservati. All rights reserved.'
FONT='/usr/share/fonts/opentype/inter/Inter-Medium.otf'
if not os.path.exists(FONT): FONT=glob.glob('/usr/share/fonts/opentype/inter/Inter-*.otf')[0]
MAXS=1600
def box_firma(w,h):
    """Riquadro (x0, y0, x1, y1) occupato dalla firma, ombra compresa, su una foto w x h."""
    fs=max(13,round(max(w,h)*0.0165)); f=ImageFont.truetype(FONT,fs)
    l,t,r,b=f.getbbox(TXT); m=round(max(w,h)*0.018)
    x=w-m-(r-l)-l; y=h-m-(b-t)-t; pad=round(fs*0.7)
    return (x+l-pad, y+t-pad, min(w,x+r+pad), min(h,y+b+pad))
def disegna_firma(im):
    """Scrive "© Andrea Albano" in basso a destra su un'immagine RGB e la restituisce.
    La usa anche miniature.py per le anteprime da condividere."""
    w,h=im.size; fs=max(13,round(max(w,h)*0.0165)); f=ImageFont.truetype(FONT,fs)
    l,t,r,b=f.getbbox(TXT); m=round(max(w,h)*0.018)
    x=w-m-(r-l)-l; y=h-m-(b-t)-t
    sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).text((x,y+1),TXT,font=f,fill=150)
    sh=sh.filter(ImageFilter.GaussianBlur(fs*0.22))
    im=Image.composite(Image.new('RGB',im.size,(0,0,0)),im,sh)
    ov=Image.new('L',im.size,0); ImageDraw.Draw(ov).text((x,y),TXT,font=f,fill=205)
    return Image.composite(Image.new('RGB',im.size,(255,255,255)),im,ov)
def exif_firma():
    e=Image.Exif(); e[0x8298]=NOTE; e[0x013B]='Andrea Albano'; return e
def firma(p):
    im=Image.open(p)
    ex=im.getexif()
    if ex.get(0x8298): return False
    im=im.convert('RGB')
    if max(im.size)>MAXS: im.thumbnail((MAXS,MAXS),Image.LANCZOS)
    im=disegna_firma(im)
    im.save(p,quality=90,method=6,exif=exif_firma().tobytes()); return True
if __name__=='__main__':
    n=0
    for d in DIRS:
        for p in sorted(glob.glob(d+'/*.webp')): n+=firma(p)
    print('firmate',n)
