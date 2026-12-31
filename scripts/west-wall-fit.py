"""100416 side view at 98.16 s, 720 x 406. No change to viewer projection."""
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

# Corner, floor, intersections of four consecutive mortar joints with
# the corner, then left and right edges of both illuminated portions.
obs=np.array([(184,361),(183,284),(181,196),(179,105),(176,16),
              (330,255),(386,250),(650,257),(705,257)])
def error(p,f):
    w,course,h,along,dist,r,t,y=p
    wall=[[0,i*course,0] for i in range(5)]
    signs=[[i*w,h,-.076] for i in (2.5,3.5,8.2,9.2)]
    a=Rotation.from_euler('yxz',[r,t,y]).apply(np.array(wall+signs)-[along,1.65,-dist])
    uv=a[:,:2]/a[:,2:]*[f,-f]+[360,203]
    # 98.16: the first joint at the far lamp lies at y=282.
    q=Rotation.from_euler('yxz',[r,t,y]).apply([8.7*w-along,course-1.65,dist])
    return np.r_[(uv-obs).ravel(),203-f*q[1]/q[2]-282,250*y]
def solve(f,lock=()):
    initial=[.36,.55,.72,1.2,3,0,-.2,0]
    def fun(v):return error(np.r_[list(lock),v],f)
    p=least_squares(fun,initial[len(lock):],bounds=([.2,.3,.35,.2,1,-.45,-.6,-.15][len(lock):],
                       [.75,.95,1.1,4,7,.45,.1,.15][len(lock):]))
    return np.r_[list(lock),p.x],np.sqrt(np.mean(p.fun[:-1]**2))
if __name__=='__main__':
    print('source focal | sign width, course, height, along, distance | rms px, fixed 380, fixed 381')
    for f in (350,425,500,575,650):
        p,e=solve(f)
        print(f,p[:5].round(3),round(e,2),round(solve(f,(8.56/16.7,.47,.73))[1],2),round(solve(f,(8.56/16.7,.59,.59*1.35))[1],2))
