import bpy,math,sys,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as w2c
W,H,SMP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); N=int(sys.argv[4]); FR=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(N)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def mat(n,col,metal=0,rough=.4,emis=None,coat=0):
  m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Specular IOR Level'].default_value=.5 if metal else .12
  b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
  if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.03
  return m
def tex(n,path):
  m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); i=nt.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(path); nt.links.new(i.outputs[0],e.inputs[0]); e.inputs[1].default_value=.95; nt.links.new(e.outputs[0],o.inputs[0]); return m
AL=mat('alu',(.60,.605,.63),.82,.34); b_=AL.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Color'].default_value=(.62,.625,.66,1); b_.inputs['Emission Strength'].default_value=.10; INK=mat('ink',(.012,.010,.02),0,.35); BLK=mat('glass',(.004,.004,.005),0,.35); KEY=mat('key',(.006,.006,.007),0,.6); WELL=mat('well',(.012,.012,.014),0,.6); PAD=mat('pad',(.50,.505,.53),1,.22); GAP=mat('gap',(.05,.05,.055),1,.4)
def slab(w,d,h,r,m,par,loc,bev=.02,rot=None):
  # rounded rectangle prism, centred in x and y, bottom at z=0
  c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(h/2-bev,1e-4); c.bevel_depth=bev; c.bevel_resolution=4; c.offset=-bev
  s=c.splines.new('POLY'); pts=[]
  for cx,cy,a0 in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
    for k in range(13): a=math.radians(a0+k*7.5); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
  s.points.add(len(pts)-1)
  for p,(x,y) in zip(s.points,pts): p.co=(x,y,0,1)
  s.use_cyclic_u=True; o=bpy.data.objects.new('s',c); sc.collection.objects.link(o); o.data.materials.append(m); o.parent=par; o.location=(loc[0],loc[1],loc[2]+h/2)
  return o
quads={}; lids={}
def laptop(name,loc,yaw,open_,img):
  R=bpy.data.objects.new(name,None); sc.collection.objects.link(R); R.location=loc; R.rotation_euler=(0,0,math.radians(yaw))
  BW,BD=14.0,9.8   # cm-ish/2.5
  slab(BW,BD,.40,.55,AL,R,(0,0,.06),.05)
  slab(11.9,4.55,.012,.14,WELL,R,(0,1.65,.452),.004)
  ky=[(3.62,.44,14),(2.98,.70,14),(2.20,.70,14),(1.42,.70,13),(.64,.70,12)]
  for y,kh,n in ky:
    kw=11.7/n
    for i in range(n): slab(kw-.1,kh-.09,.05,.07,KEY,R,(-5.85+kw*(i+.5),y,.462),.012)
  x=-5.85
  for kw in(.83,.83,.83,1.05,4.35,1.05,.83,.64,.64,.64): slab(kw-.1,.61,.05,.07,KEY,R,(x+kw/2,-.14,.462),.012); x+=kw
  slab(5.5,3.35,.006,.22,GAP,R,(0,-2.75,.457),.002); slab(5.46,3.31,.008,.21,PAD,R,(0,-2.75,.458),.003)
  slab(1.9,.10,.10,.04,GAP,R,(0,-BD/2+.0,.40),.01)
  P=bpy.data.objects.new('lid',None); lids[name]=P; sc.collection.objects.link(P); P.parent=R; P.location=(0,BD/2-.10,.46); P.rotation_euler=(math.radians(open_-0),0,0)
  # lid in its own frame: x across, y up the screen, z towards the person after opening
  LH=9.45
  slab(BW,LH,.20,.55,AL,P,(0,LH/2,-.24),.05); slab(BW-.08,LH-.08,.03,.52,BLK,P,(0,LH/2,-.052),.008)
  slab(11.5,.34,.34,.16,GAP,P,(0,-.05,-.28),.05)
  sw=13.55; sh=sw*10/16; y0=LH-.24-sh; z=-.018
  rr=.34; vs=[(-sw/2,y0,z),(sw/2,y0,z),(sw/2,y0+sh,z),(-sw/2,y0+sh,z)]; ring=[]
  for cx,cy,a0 in((sw/2-rr,sh-rr,0),(-sw/2+rr,sh-rr,90),(-sw/2+rr,rr,180),(sw/2-rr,rr,270)):
    for k in range(9): a=math.radians(a0+k*11.25); ring.append((cx+rr*math.cos(a),y0+cy+rr*math.sin(a),z))
  me=bpy.data.meshes.new('scr'); me.from_pydata(vs+ring,[],[tuple(range(4,4+len(ring)))]); uv=me.uv_layers.new()
  for i,(x_,y_,_) in enumerate(ring): uv.data[i].uv=((x_+sw/2)/sw,(y_-y0)/sh)
  o=bpy.data.objects.new('scr',me); sc.collection.objects.link(o); o.data.materials.append(tex(name,img)); o.parent=P
  quads[name]=(o,[3,2,1,0])
  def disc(x,y):
    c=bpy.data.curves.new('e','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=.004; sp=c.splines.new('POLY'); sp.points.add(47)
    for k,p in enumerate(sp.points): p.co=(.52*math.cos(k*math.tau/48),.52*math.sin(k*math.tau/48),0,1)
    sp.use_cyclic_u=True; q=bpy.data.objects.new('e',c); sc.collection.objects.link(q); q.data.materials.append(INK); q.parent=P; q.location=(x,y,-.246)
  ym=LH/2; disc(-1.39,ym-.17); disc(1.39,ym-.17)
  c=bpy.data.curves.new('m','CURVE'); c.dimensions='3D'; c.bevel_depth=.085; c.bevel_resolution=3; c.use_fill_caps=True; sp=c.splines.new('POLY'); sp.points.add(24)
  for k,p in enumerate(sp.points): a=math.radians(20+140*k/24); p.co=(.64*math.cos(a),.57*math.sin(a),0,1)
  q=bpy.data.objects.new('m',c); sc.collection.objects.link(q); q.data.materials.append(INK); q.parent=P; q.scale=(1,1,.1); q.location=(0,ym-.03,-.243)
import os
D=os.getcwd()+'/'
laptop('mail',(0,0,0),0,82,D+'wall.jpg')
# white studio
bpy.ops.mesh.primitive_plane_add(size=400); f=bpy.context.object; f.is_shadow_catcher=True
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
def area(loc,tgt,sx,sy,e):
  l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((0,6,34),(0,0,0),44,20,11000); area((-34,-14,20),(0,0,4),10,26,5200); area((34,-14,20),(0,0,4),10,26,5200)
# dark cards, so the metal gets an edge
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.lens=51
r=sc.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=W,H; r.film_transparent=True; sc.cycles.samples=SMP; sc.cycles.use_denoising=False; sc.view_settings.view_transform='Standard'; r.use_persistent_data=True
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='8'
for m in bpy.data.materials:
  for n in(m.node_tree.nodes if m.node_tree else []):
    if n.type=='EMISSION': n.name='EMI'
e=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
import os,json
A=(Vector((0,-47,24)),Vector((0,0,7.6))); M=(Vector((0,-41,11.5)),Vector((0,0,4.6)))
def setf(i):
  u=i/(N-1)
  for k,lag in(('mail',0),): lids[k].rotation_euler=(math.radians(166-84*e((u-lag)/.52)),0,0)
  for k in('mail',): bpy.data.materials[k].node_tree.nodes['EMI'].inputs[1].default_value=.15+.8*e((u-.12)/.3)
  bpy.context.view_layer.update()
  o=quads['mail'][0]; 
  R=math.radians(82); C=Vector((0,14/2-2.2+0,0)); base=lids['mail'].matrix_world.translation
  up=Vector((0,math.cos(R),math.sin(R))); nr=Vector((0,-math.sin(R),math.cos(R))); cen=base+up*(9.45-.24-13.55*.3125)
  a=e(u/.5); b=e((u-.42)/.56); E=(cen+nr*23.6,cen)
  L=A[0].lerp(M[0],a).lerp(E[0],b); T=A[1].lerp(M[1],a).lerp(E[1],b); co.location=L; co.rotation_euler=(T-L).to_track_quat('-Z','Y').to_euler(); bpy.context.view_layer.update()
  res={}
  for n,(o,ix) in quads.items():
    P_=[o.matrix_world@o.data.vertices[k].co for k in ix]; nn=(o.matrix_world.to_3x3()@Vector((0,0,1))).normalized(); f=nn.dot((L-P_[0]).normalized())
    pr=[w2c(sc,co,p) for p in P_]; res[n]=dict(q=[[round(p.x,5),round(1-p.y,5)] for p in pr],f=round(f,3))
  return res
json.dump([setf(i) for i in range(N)],open('/dev/null','w'))
f.hide_render=True; w.node_tree.nodes['Background'].inputs[1].default_value=0
for o_ in sc.objects:
  if o_.type=='LIGHT': o_.hide_render=True
sc.cycles.max_bounces=0
for i in FR:
  out=f'{D}msk/{i:03d}.png'
  if os.path.exists(out) and len(sys.argv)<6: continue
  setf(i); r.filepath=out; bpy.ops.render.render(write_still=True)
