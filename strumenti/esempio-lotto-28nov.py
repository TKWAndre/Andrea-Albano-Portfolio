import sys
sys.path.insert(0, '/mnt/project-files/andrea-albano/blog-strumenti/')
from PIL import Image, ImageOps
from grade import grade
U='/mnt/project-files/andrea-albano/originali/'
D='/home/user/andrea-albano-portfolio/assets/img/blog/giappone/'
def L(k): return ImageOps.exif_transpose(Image.open(U+k+'-image.jpg')).convert('RGB')
jobs={
 'quartiere-semaforo':('2afcbe01',None,dict(lift=0.08,contrast=0.14,sat=1.05,tone=0.02)),
 'fiume-andrea':('5de816e2',(0,0,960,1150),dict(lift=0.22,contrast=0.16,sat=1.06,tone=0.03)),
 'sera-insegne':('0581f0e0',None,None),
 'sera-albero':('60061d1a',(0,0,960,1240),None),
 'stazione-murale':('8ff9c668',(0,330,960,1160),dict(lift=0.06,contrast=0.12,sat=1.08,tone=0.02)),
 'asakusa-pagoda':('05cc57a9',None,dict(lift=0.16,contrast=0.24,sat=1.12,tone=0.03)),
 'asakusa-noi-due':('747364db',(0,150,959,1280),dict(lift=0.10,contrast=0.14,sat=1.04,tone=0.025)),
 'asakusa-tempietto':('77ddac88',None,dict(lift=0.12,contrast=0.18,sat=1.08,tone=0.02)),
 'asakusa-matcha':('6c477e90',(0,560,960,1280),dict(lift=0.08,contrast=0.14,sat=1.06,tone=0.02)),
 'skytree-cartello':('67636628',(0,200,960,1200),None),
 'tokyo-pizza':('dd48a859',None,dict(lift=0.06,contrast=0.14,sat=1.08,tone=0.03)),
}
th=[]
for n,(k,c,g) in jobs.items():
    im=L(k)
    if c: im=im.crop(c)
    if g: im=grade(im,**g)
    im.save(D+n+'.webp',quality=88,method=6); print(n,im.size)
    t=im.copy(); t.thumbnail((300,400)); th.append(t)
W=Image.new('RGB',(300*6,800),'white')
for i,t in enumerate(th): W.paste(t,((i%6)*300,(i//6)*400))
W.save('/tmp/claude-0/media/sheet3.jpg',quality=80)
