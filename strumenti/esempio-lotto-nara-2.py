# Secondo lotto di Nara (2026-12-02): rigenera il portfolio fotografico (24 foto, numerate) e aggiunge le foto del blog.
import sys, os
sys.path.insert(0, '/mnt/project-files/andrea-albano/blog-strumenti/')
from PIL import Image, ImageOps
from grade import grade
U='/mnt/project-files/andrea-albano/originali/'
R='/home/user/andrea-albano-portfolio/assets/img/'
B=R+'blog/parco-di-nara/'; F=R+'fotografia/'
def L(k): return ImageOps.exif_transpose(Image.open(U+k+'-image.jpg')).convert('RGB')
G=dict(lift=0.10,contrast=0.10,sat=1.04,tone=0.02)
# nome: (file, ritocco, posto nel portfolio o None, ritaglio in frazioni o None)
J={
 'cervo-che-dorme':('884f8609',None,1,None),
 'muso-in-controluce':('e202a39e',None,2,None),
 'cervi-sotto-gli-aceri':('042d788b',None,3,None),
 'lanterna':('7bc59baa',None,4,None),
 'cerbiatto':('3b86cd78',G,5,None),
 'cervo-sul-viale':('9cc0d2b6',None,6,None),
 'tre-cervi':('02c16af9',None,7,None),
 'cervo-e-tenda':('188d352b',None,8,None),
 'aceri':('1ecc2f50',None,9,None),
 'cerbiatto-tra-i-tronchi':('9b334cc0',G,10,None),
 'cerbiatto-dietro-le-sbarre':('d6988076',None,11,None),
 'laghetto':('e887f45f',None,12,None),
 'torii':('1d9f59c5',None,13,None),
 'sguardo':('0d484607',None,14,None),
 'testa-a-testa':('97c868c4',None,15,(0,0.12,1,1)),
 'cervo-luce':('a48e737d',None,16,None),
 'cerbiatto-sdraiato':('45cc470f',None,17,None),
 'rami-di-acero':('4cca4174',None,18,None),
 'pinnacolo':('7ac27c31',dict(lift=0.14,contrast=0.06,sat=1.03,tone=0.015),19,None),
 'due-cervi':('7870bbf4',None,20,None),
 'cervo-a-riposo':('5d846a71',None,21,None),
 'acero-rosso':('303d418c',None,22,None),
 'profilo':('1ec8cfdd',None,23,None),
 'cervo-sui-gradini':('47c853f5',None,None,None),  # niente 24: era un doppione della copertina, tolto dal portfolio (dic. 2026)
 'grande-torii':('10a1ba7f',G,None,None),
 'aceri-tronco':('a4f4bcb8',None,None,None),
 'cervo-di-spalle':('66399f34',G,None,None),
 'strisce':('847f1a5d',None,None,(0.13,0.12,1,1)),
 'cartello':('98e74db1',None,None,None),
 'tombino':('7d8f6236',None,None,None),
 'tempio':('544d8c4b',None,None,(0,0,1,0.80)),
 'marciapiede':('65e73e94',None,None,None),
 'biscotto':('d837714e',None,None,None),
}
for f in os.listdir(F):
    if f.endswith('.webp'): os.remove(F+f)
for n,(k,g,pf,c) in J.items():
    im=L(k)
    if c:
        w,h=im.size; im=im.crop((int(c[0]*w),int(c[1]*h),int(c[2]*w),int(c[3]*h)))
    if g: im=grade(im,**g)
    im.save(B+n+'.webp',quality=86,method=6)
    if pf: im.save(F+'%02d-nara-%s.webp'%(pf,n),quality=88,method=6)
L('884f8609').crop((0,560,1932,1930)).save(B+'copertina.webp',quality=88,method=6)

# targa del furgone sfocata in strisce.webp (GaussianBlur 14 sul riquadro della targa)
