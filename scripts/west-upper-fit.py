"""121318. Fit the common stair corner using the 540px full frame.
Positive X points towards the stair. Z measures back from the end screen.
"""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
frames=[
 [[147,91],[175,91],[244,130],[273,130],[244,34],[273,34],[309,173],[375,234]],
 [[146,130],[181,128],[265,190],[305,189],[265,55],[305,55],[376,287]],
 [[17,134],[67,126],[195,207],[246,198],[177,32],[234,27]]]
def fit(f,height):
 def residual(p):
  strip,x,z,pier,fire=p[:5]
  pts=np.array([[0,0,0],[strip,0,0],[x,0,z],[x+.5,0,z],[x,height,z],[x+.5,height,z],[1.56,0,pier],[1.64,0,fire]])
  errors=[(strip-.64)*45,(x-1.19)*35]
  for i,obs in enumerate(frames):
   u,d,a,t,r=p[5+5*i:10+5*i]
   v=Rotation.from_euler('yxz',[a,t,r]).apply((pts[:len(obs)]-[u,1.65,d])*[1,1,-1])
   errors.extend(((v[:,:2]/v[:,2:]*[f,-f]+[270,152])-obs).ravel())
   errors.extend([r*55,(u-.8)*10])
  return errors
 p=[.65,1.19,2,4,5]+[.7,7,0,.4,0,.7,6,0,.3,0,.7,5,.3,.4,0]
 q=least_squares(residual,p,bounds=([0]*5+[.28,0,-2,-2,-.2]*3,[15]*5+[1.3,18,2,2,.2]*3))
 print(height,f, 'strip, cabinet offset, cabinet depth, pier depth, fire return depth',q.x[:5].round(2),'RMS',round(np.mean(q.fun**2)**.5,2))
 print(q.x[5:].reshape(3,5).round(3))
if __name__=='__main__':
 for height in (1.32,1.46,1.56,1.74):
  for f in (263,315,375,430):fit(f,height)
