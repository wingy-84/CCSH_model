import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
def fit(p,f):
 l,h=p[:2]
 out=[]
 for i,(a,b,c,d) in enumerate([((48,130),(306,108),(367,42),(643,154)),((293,199),(575,206),(678,148),None)]):
  x,z,r,t,y=p[2+5*i:7+5*i]
  v=np.array([[-1.62,0,.155],[0,0,0],[-.076,h,-l*3/16.7],[-.076,h,-l*8.7/16.7]])-[x,1.65,-z]
  v=Rotation.from_euler('yxz',[r,t,y]).apply(v)
  u=v[:,:2]/v[:,2:]*[f,-f]+[360,202.5]
  n=4-i
  out.extend((u[:n]-[a,b,c,d][:n]).ravel())
  out.extend([y*180,(x+.9)*15])
 return out

# Source-only sensitivity test. Coordinates in 720 x 405 source frames
# 121318 #173 and #176. Each pair of jamb feet precedes the light centres.
# Assume the current 1.62 m opening and 0.155 m jamb stagger.
if __name__ == '__main__':
 print('focal_px wall_m lamp_m rms_free rms_522 rms_744')
 for f in [350,425,500,575,650]:
  def solve(length=None):
   initial=[5,.63,-1,4,-.3,-.5,0,-1,3,.1,-.5,0]
   low=[2,.4]+[-2,1,-1,-1,-.2]*2
   high=[10,.9]+[-.15,8,1,1,.2]*2
   if length is not None:
    initial[0]=length
    low[0],high[0]=length-.00001,length+.00001
   p=least_squares(fit,initial,args=(f,),bounds=(low,high))
   if not p.success:
    raise RuntimeError(p.message)
   return p.x[:2],np.sqrt(np.mean(np.r_[p.fun[:8],p.fun[10:16]]**2))
  pair,rms=solve()
  print(f,*np.round([*pair,rms,solve(5.22)[1],solve(7.44)[1]],2))
