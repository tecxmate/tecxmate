# The scenes' photos with a hole where the screen is (the live screen shows through), without the maker's name.
import cv2,numpy as np,os
R='/tmp/claude-0/-home-user/14d394c8-7041-54b4-89fd-3fcf81ff4bbd/scratchpad/comp/'
SC={'chat':(R+'full/4064845.jpg',[[429,176],[1058.5,122.5],[1083.5,507],[469,578.5]],(200,40,1500,906.7)),
'social':(R+'full/4065623.jpg',[[88,720],[1302,453],[1338,1180],[232,1535]],(0,350,1800,1550)),
'dev-zh':(R+'full/dev_zh.png',[[158,357],[840,322],[851,728],[192,862]],(0,0,1800,1200)),
'dev-en':(R+'full/dev_en.png',[[158,357],[840,322],[851,728],[192,862]],(0,0,1800,1200))}
# around the name, on the 1800-wide photo
NAME={'chat':[[748,559],[820,548],[823,564],[751,576]],'social':[[758,1378],[890,1335],[906,1368],[770,1412]]}
os.makedirs('ph',exist_ok=True)
for k,(f,q,c) in SC.items():
  ph=cv2.imread(f); s=ph.shape[1]/1800
  if k in NAME:
    P=np.float32(NAME[k])*s; m=np.zeros(ph.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(P)],255)
    x,y,w,h=cv2.boundingRect(np.int32(P)); p=40; sl=np.s_[y-p:y+h+p,x-p:x+w+p]
    a=ph[sl].copy(); fixed=cv2.inpaint(a,m[sl],9,cv2.INPAINT_TELEA)
    soft=cv2.GaussianBlur(fixed,(0,0),6).astype(np.float32); mm=cv2.GaussianBlur(m[sl].astype(np.float32)/255,(0,0),2)[...,None]
    n=np.random.default_rng(1).normal(0,2.2,a.shape[:2])[...,None]
    ph[sl]=np.clip(a*(1-mm)+(soft+n)*mm,0,255).astype(np.uint8)
    cv2.imwrite(f'ph/{k}-name.png',ph[sl])
  x0,y0,x1,y1=[int(round(v*s)) for v in c]
  for OW,suffix in ((2400,'-large'),(1440,'')):
    OH=OW*2//3; z=OW/(c[2]-c[0]); A=np.array([[z,0,-c[0]*z],[0,z,-c[1]*z],[0,0,1.]])
    base=cv2.resize(ph[y0:y1,x0:x1],(OW,OH),interpolation=cv2.INTER_AREA)
    SS=4; m=np.zeros((OH*SS//2,OW*SS//2),np.uint8); S2=SS/2
    # a hair smaller than the screen, so that no light line shows between them
    cv2.fillPoly(m,[np.int32(np.round(np.float32([(A@[x,y,1])[:2] for x,y in q])*S2))],255); m=cv2.erode(m,np.ones((3,3),np.uint8))
    m=cv2.resize(m,(OW,OH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if k=='social':
      gr=cv2.cvtColor(ph,cv2.COLOR_BGR2GRAY).astype(np.float32); lum=cv2.GaussianBlur(np.clip((gr-150)/50,0,1),(0,0),3)
      m*=cv2.resize(lum[y0:y1,x0:x1],(OW,OH),interpolation=cv2.INTER_AREA)
    if k.startswith('dev'):
      o=np.full((OH*2,OW*2),255,np.uint8); cv2.fillPoly(o,[np.int32([(A@[x,y,1])[:2]*2 for x,y in [[352,822],[802,738],[888,1048],[443,1160]]])],0); m*=cv2.resize(o,(OW,OH),interpolation=cv2.INTER_AREA)/255
    out=np.dstack([base,((1-m)*255).round().astype(np.uint8)])
    cv2.imwrite(f'ph/scene-{k}{suffix}.webp',out,[cv2.IMWRITE_WEBP_QUALITY,82 if OW<2000 else 78])
