"""170957. Fit the centres of the lower transom course, no FOV parameter."""
import numpy as np

# Full frame at 576 x 324. The first column at the east end is often
# behind the upstand. Indices increase westward, as viewed descending.
marks = [
 (28,1,73,93,247,86),
 (28.5,1,102,199,272,196),
 (28.75,1,111,211,281,207),
 (29.25,0,90,80,300,76),
]
f=162/np.tan(np.pi/6)
def fit(width, x, z, first, left, yl, right, yr):
    pitch=width/11
    eye=5.35-.167*np.clip(np.floor((z-41.34)/.2875),0,8)
    # Solve yaw and pitch from the ray through the central aperture.
    h=3.26+5.5*pitch-eye
    dx=-59.17+width/2-x
    dz=45.40-z
    mid=left+(right-left)*(5-first)/(10-first)
    up=162-(yl+yr)/2
    pitchAngle=np.arctan2(h,np.hypot(dx,dz))-np.arctan2(up,np.hypot(f,mid-288))
    yaw=np.pi+np.arctan2(dx,dz)+np.arctan2(mid-288,f)
    for _ in range(4):
        dep=-np.sin(yaw)*dx-np.cos(yaw)*dz
        yview=np.arctan2(h,dep)-np.arctan2(up,f)
        depth=dep*np.cos(yview)+h*np.sin(yview)
        lateral=np.cos(yaw)*dx-np.sin(yaw)*dz
        yaw+=np.arctan2(mid-288,f)-np.arctan2(lateral,depth)
        pitchAngle=yview
    c,s=np.cos(yaw),np.sin(yaw)
    a,b=np.cos(pitchAngle),np.sin(pitchAngle)
    def project(i):
        d=dx+(5-i)*pitch
        depth=-s*d-c*dz
        scale=f/(depth*a+h*b)
        return 288+scale*(c*d-s*dz),162-scale*(h*a-depth*b)
    u,v=project(first)
    r,t=project(10)
    return np.sqrt(((u-left)**2+(v-yl)**2+(r-right)**2+(t-yr)**2)/2),yaw,pitchAngle

if __name__=='__main__':
    # Compare solutions on the floor with the same walking eye height.
    x,z=np.meshgrid(np.arange(-58.82,-57.48,.02),np.arange(41.34,43.64,.01))
    for width in [1.98,2.16,2.36]:
        for time,*pts in marks:
            err,yaw,pitch=fit(width,x,z,*pts)
            j=err.argmin()
            print(width,time,*(round(float(a.flat[j]),3) for a in [x,z,yaw,pitch,err]))

    from pathlib import Path
    from PIL import Image, ImageDraw
    root=Path('references/west388')
    if (root/'fit/down2925.jpg').exists():
        sheet=Image.new('RGB',(1440,1200),'#12232d')
        labels=ImageDraw.Draw(sheet)
        for row,(name,(time,*_)) in enumerate(zip(['down28','down285','down2875','down2925'],marks)):
            for col,(path,label) in enumerate([(root/(name+'.png'),f'170957  {time}s'),
                    (root/'after'/(name+'.jpg'),'388  fixed walk'),(root/'fit'/(name+'.jpg'),'388  window fit')]):
                labels.text((480*col+8,300*row+8),label,fill='white')
                sheet.paste(Image.open(path).resize((480,270)),(480*col,300*row+30))
        sheet.save(root/'fit-compare.jpg',quality=94)
