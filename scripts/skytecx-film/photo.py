# The scenes' photos, 16 by 9: more table or wall on the left for the words, a hole where the screen is (the live screen
# shows through), and without the computer maker's name. Lengths are on a photo 1800 wide.
import cv2,numpy as np,os
R='/tmp/claude-0/-home-user/14d394c8-7041-54b4-89fd-3fcf81ff4bbd/scratchpad/comp/'
CHAT=[[429,176],[1058.5,122.5],[1083.5,507],[469,578.5]]; SOC=[[88,720],[1302,453],[1338,1180],[232,1535]]; DEV=[[158,357],[840,322],[851,728],[192,862]]
#          photo, screen, left, top, right (the height follows)
SC={'chat':(R+'full/4064845.jpg',CHAT,(-260,40,1468)),
'social':(R+'full/4065623.jpg',SOC,(-1050,250,1800)),
'dev-zh':(R+'full/dev_zh.png',DEV,(-430,58,1600)),
'dev-en':(R+'full/dev_en.png',DEV,(-430,58,1600))}
NAME={'chat':[[748,559],[820,548],[823,564],[751,576]],'social':[[758,1378],[890,1335],[906,1368],[770,1412]]}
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
  if k=='social':
    gr=cv2.cvtColor(ph,cv2.COLOR_BGR2GRAY).astype(np.float32); lum=cv2.GaussianBlur(np.clip((gr-150)/50,0,1),(0,0),3)
  Y1=Y0+(X1-X0)*9/16; assert Y1*s<=ph.shape[0]+1,(k,Y1,ph.shape[0]/s)
  for OW,suffix in ((2880,'-large'),(1600,'')):
    OH=OW*9//16; z=OW/(X1-X0); pt=lambda x,y:((x-X0)*z,(y-Y0)*z)
    cut=lambda im:cv2.resize(im[int(Y0*s):int(Y1*s),0:int(X1*s)],(OW-int(-X0*z),OH),interpolation=cv2.INTER_AREA)
    pic=cut(ph).astype(np.float32); n=OW-pic.shape[1]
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
    if k.startswith('dev'):
      d=np.clip((np.arange(OW)/OW-.10)/.24,0,1)[None,:,None]; d=d*d*(3-2*d); base=base*d+np.float32([24,21,20])*(1-d)
    Q=np.float32([pt(*v) for v in q]); m=np.zeros((OH*2,OW*2),np.uint8); cv2.fillPoly(m,[np.int32(np.round(Q*2))],255); m=cv2.erode(m,np.ones((3,3),np.uint8))
    m=cv2.resize(m,(OW,OH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if k=='social': m[:,n:]*=cut(lum); m[:,:n]=0
    if k.startswith('dev'):
      o=np.full((OH*2,OW*2),255,np.uint8); cv2.fillPoly(o,[np.int32([[v*2 for v in pt(x,y)] for x,y in [[352,822],[802,738],[888,1048],[443,1160]]])],0); m*=cv2.resize(o,(OW,OH),interpolation=cv2.INTER_AREA)/255
    out=np.dstack([np.clip(base,0,255).astype(np.uint8),((1-m)*255).round().astype(np.uint8)])
    cv2.imwrite(f'ph/scene-{k}{suffix}.webp',out,[cv2.IMWRITE_WEBP_QUALITY,82 if OW<2000 else 76])
    if OW<2000: cv2.imwrite(f'ph/v-{k}.png',cv2.resize(out[...,:3],(800,450)))
