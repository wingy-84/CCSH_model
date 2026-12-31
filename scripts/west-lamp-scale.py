"""Fit the two light boxes without fixing their distance to the hidden wall end.
121318 frames 173 and 176, full 720 x 405. Camera height 1.65 m.
"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
frames=[
 [(48,130),(306,108),(353,31),(381,35),(353,49),(380,54),(600,120),(693,152),(594,150),(684,186)],
 [(293,199),(575,206),(660,128),(702,138),(658,153),(697,168)]]
def residual(p,f):
 w,h,dy,first,second=p[:5]
 points=[[-1.62,0,.155],[0,0,0]]
 for dist in (first,second):
  points.extend([[-.076,h+y,-dist+z] for y in (dy/2,-dy/2) for z in (w/2,-w/2)])
 errors=[]
 for i,target in enumerate(frames):
  x,z,r,t,y=p[5+5*i:10+5*i]
  v=Rotation.from_euler('yxz',[r,t,y]).apply(np.array(points[:len(target)])-[x,1.65,-z])
  uv=v[:,:2]/v[:,2:]*[f,-f]+[360,202.5]
  errors.extend((uv-target).ravel())
  errors.extend([y*120,(x+.9)*10])
 return errors
def solve(f,fixed=()):
 initial=[.36,.75,.16,1.08,3.13]+[-1,4,-.3,-.5,0,-1,3,.1,-.5,0]
 lo=[.15,.45,.08,.3,1.5]+[-2,1,-1,-1,-.2]*2
 hi=[.75,1.2,.3,2.5,6]+[-.15,8,1,1,.2]*2
 n=len(fixed)
 fit=least_squares(lambda p:residual(np.r_[list(fixed),p],f),initial[n:],bounds=(lo[n:],hi[n:]))
 return np.r_[list(fixed),fit.x],np.sqrt(np.mean(fit.fun**2))
if __name__=='__main__':
 for f in (350,425,500,575,650):
  w=8.56/16.7
  p,e=solve(f)
  print(f,p[:5].round(3),np.round([e,solve(f,(w,.7965,.16,3*w,8.7*w))[1]],2),p[5:10].round(2))

# Same camera stream, down the flight then looking back to the threshold.
# The first observations were measured at 800px width, the latter at 720.
import runpy
from pathlib import Path
foot=runpy.run_path(str(Path(__file__).with_name('west-foot-fit.py')))['residual']
def joint(p,f,report=False):
 w,h,dy,first,second=p[:5]
 depth,end,course,length=p[15:19]
 q=np.r_[depth,end,w,h,course,p[19:]]
 a=foot(q,f*800/720,False,arrow_from_end=length-second).reshape(3,15)
 b=residual(p[:15],f)
 if report:
  # Exclude camera position and roll priors from the pixel errors.
  pixels=b[:20]+b[22:34]
  return np.round([np.mean(np.square(pixels))**.5,np.mean(a**2)**.5],2)
 poses=p[19:].reshape(3,6)
 return np.r_[b,.9*a.ravel(),(poses[:,1]-1.65+poses[:,2]*.59)*50,
              poses[:,5]*130,(poses[:,0]-1)*12,(depth-1.72)*40,(course-.59)*70]
if __name__=='__main__':
 for f in (425,500,575,650):
  seed=solve(f)[0]
  init=np.r_[seed,1.72,1.78,.59,6,[1,2.8,-1.95,0,-.5,0]*3]
  p=least_squares(joint,init,args=(f,),max_nfev=120).x
  print('joint',f,p[:5].round(3),p[15:19].round(3),joint(p,f,True))
  # Keep the current turn over the 1F ramp and independently estimate
  # how much error remains when the two fixed endpoints must be retained.
  def anchor(v):
   return np.r_[v[:15],1.72,1.78,.59,8.56,v[15:]]
  locked=least_squares(lambda v:joint(anchor(v),f),np.r_[p[:15],p[19:]])
  a=anchor(locked.x)
  print('fixed',f,a[:5].round(3),joint(a,f,True),a[5:10].round(2))
