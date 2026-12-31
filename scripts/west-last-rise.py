"""100416 at 79.0, 79.5, 80.5 seconds. 720x406 original frame aspect.
First two observations on each line are the uppermost visible nosing.
Last two points are the base of the door reveal. Never fit viewer zoom.
"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
frames=[
 [(196,150),(510,154),(180,198),(524,207),(148,251),(538,269),(226,147),(348,149)],
 [(182,226),(524,229),(158,282),(552,291),(125,349),(581,364),(212,223),(338,225)],
 [(95,311),(579,326),(147,276),(306,281)]]
def err(p,f,prior=True):
 w,depth,left,door=p[:4]
 out=[]
 for i,obs in enumerate(frames):
  x,h,d,yaw,pitch,roll=p[4+6*i:10+6*i]
  obj=[[u,-j*.167,-j*.2875] for j in range((len(obs)-2)//2) for u in [0,w]]
  obj.extend([[u,0,depth] for u in [left,left+door]])
  t=Rotation.from_euler('yxz',[yaw,pitch,roll]).apply(np.array(obj)-[x,h,-d])
  uv=t[:,:2]/t[:,2:]*[f,-f]+[360,203]
  out.extend((uv-obs).ravel())
  if prior:
   # The phone may be lower than the virtual eye. Limit roll and
   # penalize positions outside the visible stair.
   out.extend([yaw*75,roll*120,(x-w/2)*25,(h+.58*d-1.55)*25])
 return np.array(out+([(door-.948)*85] if prior else []))
def solve(f,lock=()):
 start=[1.4,2,.25,.948]+[.7,.6,2,0,-.32,0]*3
 n=len(lock)
 low=[.9,.6,0,.76]+[.15,.1,.55,-.65,-1,-.2]*3
 high=[2.6,4.2,.8,1.2]+[2,1.9,3,.65,.6,.2]*3
 res=least_squares(lambda v:err(np.r_[list(lock),v],f),start[n:],
                   bounds=(low[n:],high[n:]),max_nfev=300)
 if not res.success: raise RuntimeError(res.message)
 p=np.r_[list(lock),res.x]
 return p,np.mean(err(p,f,False)**2)**.5
if __name__=='__main__':
 print('source focal px | free width, depth, left reveal, door | RMS px free, v385, v386')
 for f in [425,500,575,650,800]:
  p,e=solve(f)
  fixed=[solve(f,[2.23,41.6275-z,.526,.948])[1] for z in (38.31,39.25)]
  print(f,p[:4].round(2),np.round([e,*fixed],2))
 # Compare door centres behind the rebuilt flight. The visible width
 # ends at the inner face of the 130 mm plinth. Keep opening depth,
 # threshold and frame width fixed across the three alternatives.
 print("source focal px | RMS px at left reveal 0.526, 0.240, 0.156 m")
 for f in [350,425,500,575]:
  errors=[solve(f,[1.848,2.3775,offset,.948])[1] for offset in [.526,.24,.156]]
  print(f,np.round(errors,2))
 # 397: compare both stair-to-door vectors. Offsets describe relative
 # geometry, not the translation of any particular real-world wall.
 print('397: aligned doors versus 391: isolated lower door. RMS in source pixels')
 for f in [350,425,500,575]:
  print(f, np.round([solve(f,[1.848,d,x,w])[1] for d,x,w in
    [(41.6275-36.505,2.727,.95),(1.9775,.156,.948)]],2))
