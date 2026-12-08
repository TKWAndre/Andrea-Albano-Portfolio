# Foto di Nara per Instagram (1080x1350, cornice chiara) e TikTok (1080x1920, sfondo sfocato), dagli originali.
# Stesso ritocco e ritagli del sito (esempio-lotto-nara-2.py), firma discreta, JPEG.
import sys, os, glob
sys.path.insert(0, '/mnt/project-files/andrea-albano/blog-strumenti/')
from PIL import Image, ImageOps, ImageDraw, ImageFont, ImageFilter, ImageEnhance
from grade import grade
from look_social import look
U='/mnt/project-files/andrea-albano/originali/'
OUT=sys.argv[1]
FONT=(glob.glob('/usr/share/fonts/opentype/inter/Inter-Medium.otf')+glob.glob('/usr/share/fonts/opentype/inter/Inter-*.otf'))[0]
G=dict(lift=0.10,contrast=0.10,sat=1.04,tone=0.02)
P=dict(lift=0.14,contrast=0.06,sat=1.03,tone=0.015)
# ordine consigliato: le prime 10 sono il carosello
J=[('muso-in-controluce','e202a39e',None,None),('cervi-sotto-gli-aceri','042d788b',None,None),
 ('cerbiatto-dietro-le-sbarre','d6988076',None,None),('testa-a-testa','97c868c4',None,(0,0.12,1,1)),
 ('lanterna','7bc59baa',None,None),('sguardo','0d484607',None,None),('tre-cervi','02c16af9',None,None),
 ('acero-rosso','303d418c',None,None),('cervo-e-tenda','188d352b',None,None),('profilo','1ec8cfdd',None,None),
 ('cervo-che-dorme','884f8609',None,None),('cerbiatto','3b86cd78',G,None),('cervo-sul-viale','9cc0d2b6',None,None),
 ('aceri','1ecc2f50',None,None),('cerbiatto-tra-i-tronchi','9b334cc0',G,None),('laghetto','e887f45f',None,None),
 ('torii','1d9f59c5',None,None),('cervo-luce','a48e737d',None,None),('cerbiatto-sdraiato','45cc470f',None,None),
 ('rami-di-acero','4cca4174',None,None),('pinnacolo','7ac27c31',P,None),('due-cervi','7870bbf4',None,None),
 ('cervo-a-riposo','5d846a71',None,None),('cervo-sui-gradini','47c853f5',None,None),('grande-torii','10a1ba7f',G,None),
 ('aceri-tronco','a4f4bcb8',None,None),('cervo-di-spalle','66399f34',G,None),('cartello','98e74db1',None,None),
 ('tombino','7d8f6236',None,None),('tempio','544d8c4b',None,(0,0,1,0.80)),('marciapiede','65e73e94',None,None),
 ('biscotto','d837714e',None,None)]
TXT='© Andrea Albano'
def sign(im,box,fs,inside=True,color=(255,255,255)):
    f=ImageFont.truetype(FONT,fs); d=ImageDraw.Draw(im); l,t,r,b=f.getbbox(TXT)
    x0,y0,x1,y1=box; m=round(fs*1.0)
    x=x1-m-(r-l)-l; y=(y1-m-(b-t)-t) if inside else y1+round(fs*0.9)-t
    if inside:
        sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).text((x,y+1),TXT,font=f,fill=150)
        sh=sh.filter(ImageFilter.GaussianBlur(fs*0.22)); im.paste((0,0,0),mask=sh)
        ov=Image.new('L',im.size,0); ImageDraw.Draw(ov).text((x,y),TXT,font=f,fill=205); im.paste(color,mask=ov)
    else: d.text((x+m,y),TXT,font=f,fill=color)
    return im
ex=Image.Exif(); ex[0x8298]='Copyright Andrea Albano. Tutti i diritti riservati. All rights reserved.'; ex[0x013B]='Andrea Albano'
os.makedirs(OUT+'/instagram',exist_ok=True); os.makedirs(OUT+'/tiktok',exist_ok=True)
for i,(n,k,g,c) in enumerate(J,1):
    im=ImageOps.exif_transpose(Image.open(U+k+'-image.jpg')).convert('RGB')
    if c: w,h=im.size; im=im.crop((int(c[0]*w),int(c[1]*h),int(c[2]*w),int(c[3]*h)))
    im=look(im,contrast=0.27)
    if n=='strisce': pass
    name='%02d-nara-%s.jpg'%(i,n)
    # Instagram: cornice chiara 4:5, firma sotto la foto
    W,H,M=1080,1350,64; can=Image.new('RGB',(W,H),(244,241,234))
    p=im.copy(); p.thumbnail((W-2*M,H-2*M-40),Image.LANCZOS)
    x=(W-p.width)//2; y=(H-p.height)//2-14; can.paste(p,(x,y))
    sign(can,(x,y,x+p.width,y+p.height),17,inside=False,color=(120,114,104))
    can.save(OUT+'/instagram/'+name,quality=93,subsampling=0,exif=ex.tobytes())
    # TikTok: 9:16, sfondo sfocato della stessa foto, foto intera al centro
    W,H=1080,1920; bg=ImageOps.fit(im,(W//4,H//4),Image.LANCZOS).filter(ImageFilter.GaussianBlur(14)).resize((W,H),Image.LANCZOS)
    bg=ImageEnhance.Brightness(bg).enhance(0.55)
    p=im.copy(); p.thumbnail((W,int(H*0.72)),Image.LANCZOS)
    x=(W-p.width)//2; y=(H-p.height)//2-60; bg.paste(p,(x,y))
    sign(bg,(x,y,x+p.width,y+p.height),20)
    bg.save(OUT+'/tiktok/'+name,quality=93,subsampling=0,exif=ex.tobytes())
print('fatte',len(J))
