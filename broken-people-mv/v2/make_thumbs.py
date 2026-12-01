import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
R="/home/user/Clalit-2026/broken-people-mv/"
FONT=R+"../vision-bones-mv/fonts/Anton-Regular.ttf"
logo=cv2.imread(R+"logo/logo_mono.png",cv2.IMREAD_UNCHANGED)
def make(src,out,logo_pos,logo_w=470,title_pos=None,crop=None,dark_side=None):
    im=cv2.imread(R+src,cv2.IMREAD_GRAYSCALE).astype(np.float32)/255
    if crop: x,y,w,h=crop; im=im[y:y+h,x:x+w]
    im=cv2.resize(im,(1280,720),interpolation=cv2.INTER_AREA)
    im=np.clip((im-0.5)*1.12+0.5,0,1)**0.9                      # punchier for small sizes
    yy,xx=np.mgrid[0:720,0:1280].astype(np.float32)
    im*=np.clip(1-0.22*(((xx-640)/640)**2+((yy-360)/360)**2)**1.4,0,1)
    if dark_side:                                                 # darken behind the logo for legibility
        g=np.clip((xx/1280 if dark_side=="right" else 1-xx/1280)*1.6-0.6,0,1)
        im*=1-0.45*g
    rng=np.random.default_rng(3); im=np.clip(im+cv2.GaussianBlur(rng.standard_normal(im.shape).astype(np.float32),(0,0),0.8)*0.02,0,1)
    base=Image.fromarray((im*255).astype(np.uint8)).convert("RGBA")
    lg=Image.fromarray(cv2.cvtColor(logo,cv2.COLOR_BGRA2RGBA)); h=int(logo_w*lg.height/lg.width); lg=lg.resize((logo_w,h),Image.LANCZOS)
    base.alpha_composite(lg,logo_pos)
    if title_pos:
        d=ImageDraw.Draw(base); f=ImageFont.truetype(FONT,54); f2=ImageFont.truetype(FONT,30)
        x,y=title_pos
        for dx,dy in ((2,2),(0,0)):
            d.text((x+dx,y+dy),"BROKEN PEOPLE",font=f,fill=(0,0,0,255) if dx else (238,236,230,255))
            d.text((x+dx+2,y+dy+62),"(ACOUSTIC)",font=f2,fill=(0,0,0,255) if dx else (200,198,192,255))
    base.convert("RGB").save(R+"v2/thumbnails/"+out,quality=93)
make("v2/art/v2e_blindfold.jpg","thumb1_eyes.jpg",(790,40),title_pos=(860,300),dark_side="right")
make("v2/art/v2b_alley.jpg","thumb2_alley.jpg",(790,20),title_pos=(880,560),dark_side="right")
make("v2/art/v2c_freeze.jpg","thumb3_freeze.jpg",(20,20),title_pos=(40,565),dark_side="left")
make("v2/keyframes/b34.jpg","thumb4_moth.jpg",(800,470),logo_w=430,title_pos=(40,600),dark_side=None)
