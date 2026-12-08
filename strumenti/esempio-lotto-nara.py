import sys
sys.path.insert(0, '/mnt/project-files/andrea-albano/blog-strumenti/')
from PIL import Image, ImageOps
from grade import grade
U='/mnt/project-files/andrea-albano/originali/'
R='/home/user/andrea-albano-portfolio/assets/img/'
B=R+'blog/parco-di-nara/'; F=R+'fotografia/'
def L(k): return ImageOps.exif_transpose(Image.open(U+k+'-image.jpg')).convert('RGB')
G=dict(lift=0.10,contrast=0.10,sat=1.04,tone=0.02)
# nome: (file, ritocco o None, prefisso nel portfolio o None)
J={
 'cervo-che-dorme':('884f8609',None,'01'),
 'lanterna':('7bc59baa',None,'02'),
 'cerbiatto':('3b86cd78',G,'03'),
 'cervo-e-tenda':('188d352b',None,'04'),
 'aceri':('1ecc2f50',None,'05'),
 'torii':('1d9f59c5',None,'06'),
 'cervo-luce':('a48e737d',None,'07'),
 'pinnacolo':('7ac27c31',dict(lift=0.14,contrast=0.06,sat=1.03,tone=0.015),'08'),
 'due-cervi':('7870bbf4',None,'09'),
 'cervo-sui-gradini':('47c853f5',None,'10'),
 'grande-torii':('10a1ba7f',G,None),
 'aceri-tronco':('a4f4bcb8',None,None),
 'cervo-di-spalle':('66399f34',G,None),
}
for n,(k,g,pf) in J.items():
    im=L(k)
    if g: im=grade(im,**g)
    im.save(B+n+'.webp',quality=86,method=6)
    if pf: im.save(F+pf+'-nara-'+n+'.webp',quality=88,method=6)
L('884f8609').crop((0,560,1932,1930)).save(B+'copertina.webp',quality=88,method=6)
