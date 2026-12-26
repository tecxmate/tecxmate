import cv2,numpy as np,subprocess,sys,os
R='/tmp/claude-0/-home-user/14d394c8-7041-54b4-89fd-3fcf81ff4bbd/scratchpad/comp/'
OW,OH=1440,960; N=270
SC={'chat':(R+'full/4064845.jpg',[[429,176],[1055,123],[1079,507],[469,578]],(200,40,1500,906.7),1.0,dict(c=(1590,60),ang=152,span=27,r0=130,r1=430),(0xff,0xc1,0xcf)),
'mail':(R+'walk/o_9558586.jpg',[[459,260],[1318,261],[1307,788],[471,789]],(120,0,1620,1000),.97,dict(c=(1720,-40),ang=146,span=26,r0=230,r1=590),(0xb0,0xc9,0x8f)),
'social':(R+'full/4065623.jpg',[[88,720],[1302,453],[1338,1180],[232,1535]],(0,350,1800,1550),1.0,dict(c=(900,1640),ang=270,span=34,r0=120,r1=470),(0xc4,0x8f,0xf0)),
'dev':(R+'full/dev_{l}.png',[[158,357],[840,322],[851,728],[192,862]],(0,0,1800,1200),.86,dict(c=(1303,560),ang=180,span=27,r0=130,r1=400),(0xfa,0xb8,0x7d))}
def go(k,l):
  f,q,c,g,wv,col=SC[k]; ph=cv2.imread(f.format(l=l)); s=ph.shape[1]/1800
  z=OW/(c[2]-c[0]); A=np.array([[z,0,-c[0]*z],[0,z,-c[1]*z],[0,0,1.]])
  x0,y0,x1,y1=[int(round(v*s)) for v in c]; base=cv2.resize(ph[y0:y1,x0:x1],(OW,OH),interpolation=cv2.INTER_AREA).astype(np.float32)
  Q=np.float32([(A@[x,y,1])[:2] for x,y in q]); SS=2
  M=cv2.getPerspectiveTransform(np.float32([[0,0],[1440,0],[1440,900],[0,900]]),Q*SS)
  m=cv2.resize(cv2.warpPerspective(np.ones((900,1440),np.float32),M,(OW*SS,OH*SS)),(OW,OH),interpolation=cv2.INTER_AREA); 
  if k=='social':
    gr=cv2.cvtColor(ph,cv2.COLOR_BGR2GRAY).astype(np.float32); lum=cv2.GaussianBlur(np.clip((gr-150)/50,0,1),(0,0),3)
    m*=cv2.resize(lum[y0:y1,x0:x1],(OW,OH),interpolation=cv2.INTER_AREA)
  if k=='dev':
    o=np.ones((OH*SS,OW*SS),np.float32); P=np.int32([(A@[x,y,1])[:2]*SS for x,y in [[352,822],[802,738],[888,1048],[443,1160]]]); cv2.fillPoly(o,[P],0); m*=cv2.resize(o,(OW,OH),interpolation=cv2.INTER_AREA)
  m=m[...,None]
  yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32); cx,cy,_=A@[*wv['c'],1]; rr=np.hypot(xx-cx,yy-cy)/z; an=np.degrees(np.arctan2(yy-cy,xx-cx))%360
  d=np.abs((an-wv['ang']+180)%360-180); fan=np.clip((wv['span']-d)/5,0,1); r0,r1=wv['r0'],wv['r1']
  colr=np.float32(col)
  def frame(i):
    t=i/30; sc=cv2.imread(f'fr/{k}_{l}/{i:03d}.jpg'); W=cv2.resize(cv2.warpPerspective(sc,M,(OW*SS,OH*SS),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),(OW,OH),interpolation=cv2.INTER_AREA).astype(np.float32)
    W=np.clip(cv2.addWeighted(W,1.35,cv2.GaussianBlur(W,(0,0),1),-.35,0),0,255)*g
    out=base*(1-m)+W*m
    on=np.clip((t-.6)/.4,0,1)*np.clip((3.7-t)/.5,0,1)
    if on>0:
      a=np.zeros((OH,OW),np.float32); sp=(r1-r0)/4
      for n in range(5):
        r=r0+((t*sp*1.5+n*sp)%(5*sp)); u=(r-r0)/(r1-r0)
        if u>1: continue
        dd=np.abs(rr-r); line=np.clip((6.5-dd)/1.6+.5,0,1)+.35*np.exp(-(dd/16)**2)
        a=np.maximum(a,line*fan*np.sin(np.pi*min(1,u*1.15+.12))**.8*(1-u*.35))
      a=np.clip(a*on*.92,0,1)[...,None]; out=out*(1-a)+colr*a
    return out
  if len(sys.argv)>3:
    for i in map(int,sys.argv[3:]): cv2.imwrite(f'p_{k}_{l}_{i}.jpg',frame(i),[cv2.IMWRITE_JPEG_QUALITY,92])
    return
  p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {OW}x{OH} -r 30 -i - -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709 -movflags +faststart out/{k}-{l}.mp4'.split(),stdin=subprocess.PIPE)
  first=[frame(i) for i in range(15)]
  for i in range(N):
    o=frame(i)
    if i>=N-15: w=(i-(N-15)+1)/16; w=w*w*(3-2*w); o=o*(1-w)+first[0]*w
    p.stdin.write(np.clip(o,0,255).astype(np.uint8).tobytes())
    if i==147: cv2.imwrite(f'out/{k}-{l}.webp',np.clip(o,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
  p.stdin.close(); p.wait(); print(k,l,os.path.getsize(f'out/{k}-{l}.mp4')//1024,'KB')
os.makedirs('out',exist_ok=True); cv2.setNumThreads(1); go(sys.argv[1],sys.argv[2])
