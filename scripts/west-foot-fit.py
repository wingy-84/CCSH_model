"""121318 #160–162, uncropped 800x450. Source pose only."""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

# Light centre, wall foot, tile corner, left and right grip ends,
# jamb handrail anchor, light width, lowest two horizontal joints at lamp.
obs=[
 [(78,71),(478,164),(441,164),(154,207),(194,207),(506,246),70,94,11],
 [(144,105),(540,218),(501,218),(185,255),(224,257),(557,322),59,128,42],
 [(197,183),(611,293),(568,293),(220,363),(259,365),(632,430),56,207,122],
]
def residual(p,f,prior=True,*,arrow_from_end=None):
 depth,end,w,h,spacing=p[:5]
 # z south, height, x east from foot of flight
 lamp=end-(8*w if arrow_from_end is None else arrow_from_end)
 obj=np.array([[lamp,h,depth-.076],[end,0,depth],[end-.36,0,depth],
               [.03,.92,0],[.195,.92,0],[1.86,.88,0],
               [lamp-w/2,h,depth-.076],[lamp+w/2,h,depth-.076],
               [lamp,spacing,depth],[lamp,2*spacing,depth]])
 errors=[]
 for frame,(z,y,x,yaw,pitch,roll) in zip(obs,p[5:].reshape(-1,6)):
  v=Rotation.from_euler('yxz',[yaw,pitch,roll]).apply(obj-[z,y,x])
  uv=v[:,:2]/v[:,2:]*[f,-f]+[400,225]
  errors.extend((uv[:6]-frame[:6]).ravel())
  errors.extend([uv[7,0]-uv[6,0]-frame[6],uv[8,1]-frame[7],uv[9,1]-frame[8]])
  if prior:
   errors.extend([roll*130,(y-1.65+x*.59)*50,(z-1)*12])
 if prior:
  errors.extend([(h-.63)*60,(spacing-.47)*90])
 return np.array(errors)
if __name__=='__main__':
 for f in [390,475,560,645,730]:
  initial=[1.72,.58,.445,.63,.47]+[1,2.8,-1.95,0,-.5,0]*3
  lo=[.7,-1,.15,.42,.3]+[.22,1.55,-3.2,-1,-1,-.25]*3
  hi=[4,4,.6,.9,.64]+[1.78,3.55,-.35,1,0,.25]*3
  def fit(k):
   def params(x):return np.r_[initial[:k],x]
   a=least_squares(lambda x:residual(params(x),f),initial[k:],bounds=(lo[k:],hi[k:]))
   p=params(a.x)
   return p,round(np.mean(residual(p,f,False)**2)**.5,2)
  p,r=fit(0)
  print(f,p[:5].round(3),r,fit(5)[1],p[5:].reshape(-1,6)[:,:3].round(2).tolist())
