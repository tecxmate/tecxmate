import cv2,numpy as np,os,glob
O='/home/user/tecxmate/public/products/skytecx/stage/'; os.makedirs(O,exist_ok=True)
st=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
tot=[0,0]
for f in sorted(glob.glob('seq/*.png')):
  i=os.path.basename(f)[:3]; out=O+f'l{i}.webp'
  if os.path.exists(out): continue
  a=cv2.imread(f,-1)
  if a is None or a.shape[2]!=4: continue
  mf=f.replace('seq/','msk/')
  if not os.path.exists(mf): continue
  mm=cv2.imread(mf,-1)
  if mm is None: continue
  M=mm[...,3].astype(np.float32)/255; a=a.astype(np.float32)/255; al=a[...,3]; P=a[...,:3]*al[...,None]
  free=(M<.01).astype(np.float32); A=np.where(free>0,al,0)
  def soft(r): return cv2.GaussianBlur(A,(0,0),r)/np.maximum(cv2.GaussianBlur(free,(0,0),r),1e-3)
  sh=np.clip(.3*soft(1.6)+.7*soft(8)-.012,0,1)[...,None]**1.1
  H_,W_=al.shape; ex=np.minimum(np.arange(W_),np.arange(W_)[::-1])/(W_*.16); ey=np.arange(H_)[::-1]/(H_*.07); sh=sh*(st(ex,0,1)[None,:]*st(ey,0,1)[:,None])[...,None].astype(np.float32)
  bg=1-sh*.5*np.float32([.93,.97,1.0]); inn=(M>.96).astype(np.float32); C=cv2.GaussianBlur(P*inn[...,None],(0,0),.8)/np.maximum(cv2.GaussianBlur(inn,(0,0),.8),1e-3)[...,None]
  C=np.where(inn[...,None]>0,P,C); M_=M[...,None]; o=np.clip((C*M_+(1-M_)*bg)*255,0,255).astype(np.uint8)
  cv2.imwrite(out,o,[cv2.IMWRITE_WEBP_QUALITY,84])
  if (int(i)%2==0 or int(i)>74): cv2.imwrite(O+f's{i}.webp',cv2.resize(o,(960,540),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82])
  if int(i)==0: cv2.imwrite('f0.png',o)
print(len(glob.glob(O+'l*')),sum(map(os.path.getsize,glob.glob(O+'l*')))//1024,'KB',sum(map(os.path.getsize,glob.glob(O+'s*')))//1024,'KB small')
