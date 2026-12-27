# The scenes' photos, 16 by 9: more table or wall on the left for the words, a hole where the screen is (the live screen
# shows through), and without the computer maker's name. Lengths are on a photo 1800 wide.
import cv2,numpy as np,os
R='/tmp/claude-0/-home-user/14d394c8-7041-54b4-89fd-3fcf81ff4bbd/scratchpad/comp/'
DEV=[[161,361],[837,325],[848,706],[188,838]]
# the monitor's frame, a little larger than the one in the photo, and the laptop that stands before it
FRAME=[[147,347],[850,310],[863,738],[181,875]]; FRONT=[[352,822],[802,738],[888,1048],[443,1160]]
def rounded(q,inset,r):
  # a 1440 by 900 rectangle with round corners, laid on four corners of the photo
  H=cv2.getPerspectiveTransform(np.float32([[0,0],[1440,0],[1440,900],[0,900]]),np.float32(q)); o=[]
  for cx,cy,a in ((inset+r,inset+r,180),(1440-inset-r,inset+r,270),(1440-inset-r,900-inset-r,0),(inset+r,900-inset-r,90)):
    o+=[(cx+r*np.cos(np.radians(a+t)),cy+r*np.sin(np.radians(a+t))) for t in np.linspace(0,90,16)]
  return cv2.perspectiveTransform(np.float32([o]),H)[0]
#          photo, screen, left, top, right (the height follows)
MEET=[[904,418],[1291,465.7],[1259.3,755],[878,673.3]]
SC={
# Pexels 6937858 (Niko's choice, 2026-12-27, "zoom in")
'meet':(R+'full/6937858.jpg',MEET,(130,300,1390)),
'dev-zh':(R+'full/dev_zh.png',DEV,(-360,120,1400)),
'dev-en':(R+'full/dev_en.png',DEV,(-360,120,1400))}
NAME={'offline':[[748,559],[820,548],[823,564],[751,576]]}
rng=np.random.default_rng(1)
os.makedirs('ph',exist_ok=True)
for k,(f,q,(X0,Y0,X1)) in SC.items():
  ph=cv2.imread(f); s=ph.shape[1]/1800
  if k in NAME:
    P=np.float32(NAME[k])*s; m=np.zeros(ph.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(P)],255)
    x,y,w,h=cv2.boundingRect(np.int32(P)); p=40; sl=np.s_[y-p:y+h+p,x-p:x+w+p]
    a=ph[sl].copy(); fixed=cv2.inpaint(a,m[sl],9,cv2.INPAINT_TELEA)
    soft=cv2.GaussianBlur(fixed,(0,0),6).astype(np.float32); mm=cv2.GaussianBlur(m[sl].astype(np.float32)/255,(0,0),2)[...,None]
    ph[sl]=np.clip(a*(1-mm)+(soft+rng.normal(0,2.2,a.shape[:2])[...,None])*mm,0,255).astype(np.uint8)
  Y1=Y0+(X1-X0)*9/16; assert Y1*s<=ph.shape[0]+1,(k,Y1,ph.shape[0]/s)
  for OW,suffix in ((2880,'-large'),(1600,'')):
    OH=OW*9//16; z=OW/(X1-X0); pt=lambda x,y:((x-X0)*z,(y-Y0)*z)
    cut=lambda im:cv2.resize(im[int(Y0*s):int(Y1*s),int(max(0,X0)*s):int(X1*s)],(OW-int(max(0,-X0)*z),OH),interpolation=cv2.INTER_AREA)
    pic=cut(ph).astype(np.float32); n=OW-pic.shape[1]
    if n==0: base=pic
    else:
      # the new part goes on from the photo's left edge, softer and softer, with the photo's own grain
      edge=cv2.GaussianBlur(pic[:,:int(30*z)].mean(1,keepdims=True),(1,0),0,sigmaX=1,sigmaY=14*z) if False else pic[:,:int(24*z)].mean(1)
      far=cv2.GaussianBlur(edge[:,None],(1,2*int(60*z)+1),0,sigmaY=30*z)[:,0]; near=cv2.GaussianBlur(edge[:,None],(1,2*int(12*z)+1),0,sigmaY=5*z)[:,0]
      t=np.clip(np.arange(n)[::-1]/(140*z),0,1)[None,:,None]
      new=near[:,None]*(1-t)+far[:,None]*t
      slope=(pic[:,:int(24*z)].mean((0,1))-pic[:,int(60*z):int(84*z)].mean((0,1)))/60/z if k!='dev' else 0
      if not k.startswith('dev'): new=new+np.clip(slope,-.02,.02)*np.minimum(np.arange(n)[::-1],200*z)[None,:,None]
      new=new+rng.normal(0,1.6,(OH,n))[...,None]
      base=np.concatenate([new,pic],1)
      # melt the seam
      b=int(40*z); bl=cv2.GaussianBlur(base,(0,0),10*z/2)
      w=np.clip(1-np.abs(np.arange(OW)-n)/b,0,1)[None,:,None]; w=w*w*(3-2*w); base=base*(1-w)+bl*w
    if k!='offline':
      d=np.clip((np.arange(OW)/OW-(.2 if k=='meet' else .10))/(.18 if k=='meet' else .24),0,1)[None,:,None]; d=d*d*(3-2*d); base=base*d+np.float32([24,21,20])*(1-d)
    def area(points):
      SS=4; m=np.zeros((OH*SS//2,OW*SS//2),np.uint8); k2=SS/2
      cv2.fillPoly(m,[np.int32(np.round(np.float32([pt(*v) for v in points])*k2*16))],255,cv2.LINE_AA,4)
      return cv2.resize(m,(OW,OH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if k.startswith('dev'):
      clear=1-area(FRONT); body=area(rounded(FRAME,0,30))*clear; rim=np.clip(body-area(rounded(FRAME,3,28)),0,1)
      hole=area(rounded(q,0,16)); edge=np.float32([15,13,13])
      base=base*(1-body[...,None])+(edge+rng.normal(0,1.2,(OH,OW))[...,None])*body[...,None]
      base=base+rim[...,None]*np.float32([34,32,32])
    else:
      # the photo's own screen, and a little of its real edge, becomes frame; the hole is its screen, up to the real edge, with round corners
      real=area(rounded(q,-4,10)); hole=area(rounded(q,1,12)); edge=np.float32([27,24,14]) if k=='offline' else np.float32([10,8,8])
      base=base*(1-real[...,None])+edge*real[...,None]
    m=hole
    out=np.dstack([np.clip(base,0,255).astype(np.uint8),((1-m)*255).round().astype(np.uint8)])
    cv2.imwrite(f'ph/scene-{k}{suffix}.webp',out,[cv2.IMWRITE_WEBP_QUALITY,82 if OW<2000 else 76])
    if OW<2000: cv2.imwrite(f'ph/v-{k}.png',cv2.resize(out[...,:3],(800,450)))

# The plane, Pexels 6700139 (Niko's choice, 2026-12-27: "not too bad", and "simulate the screen on the side"). Mirrored, so
# the man looks towards the app's window; the cabin wall goes on to the left for the words. No hole: the app is before it.
# Lengths are on a photo 1500 wide.
ph=cv2.flip(cv2.imread(R+'full/6700139.jpg'),1); s=ph.shape[1]/1500; X0,Y0,X1=-444,30,1280
for OW,suffix in ((2880,'-large'),(1600,'')):
  OH=OW*9//16; z=OW/(X1-X0); pic=cv2.resize(ph[int(Y0*s):int((Y0+OH/z)*s),:int(X1*s)],(int(X1*z),OH),interpolation=cv2.INTER_AREA).astype(np.float32)
  n=OW-pic.shape[1]; base=np.concatenate([np.repeat(pic[:,:1],n,1),pic],1)
  far=np.float32([38,39,41])*(1.12-.3*np.linspace(0,1,OH)[:,None,None])+rng.normal(0,1.4,(OH,OW))[...,None]
  t=np.clip((np.arange(OW)/OW-.262)/.20,0,1)[None,:,None]; t=t*t*(3-2*t); base=base*t+far*(1-t)
  cv2.imwrite(f'ph/scene-offline{suffix}.webp',np.clip(base,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82 if OW<2000 else 76])
