"""Check 140832 stair nosings on full uncropped frames. Requires Pillow, NumPy and SciPy."""
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.signal import find_peaks
from scipy.optimize import least_squares

source = next(Path('references/buildings/20261217').glob('*140832*.mp4'))
dest = Path('references/west375')
dest.mkdir(parents=True,exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',str(source),'-vf',
                r'select=between(n\,46\,103),scale=640:-2','-frames:v','58',
                '-fps_mode','passthrough','-q:v','2','-start_number','46',str(dest/'%d.jpg')],check=True)
# x position and first/last y limits exclude the back wall and the landing.
# Within these limits one dark scuff splits a riser. Score evenly spaced
# nosings projected along the line of the flight, trying every single omission.
for frame, x, lo, hi in [(51,162,28,230),(54,245,12,254),(56,278,6,310)]:
    with Image.open(dest/f'{frame}.jpg') as im:
        luminance=np.asarray(im.convert('L'))[:,x-18:x+18].mean(axis=1)
    peaks=find_peaks(-luminance,prominence=20,distance=7)[0]
    peaks=peaks[(peaks>=lo)&(peaks<=hi)]
    def score(z):
        t=np.linspace(0,1,len(z))
        def error(p):
            a,b,c=p
            return a+b*t/(1-c*t)-z
        fit=least_squares(error,[z[0],(z[-1]-z[0])*.6,.4],bounds=([-50,1,0],[100,400,.9]))
        return np.sqrt(np.mean(fit.fun**2))
    raw=score(peaks)
    rms,index=min((score(np.delete(peaks,i)),i) for i in range(1,len(peaks)-1))
    if raw < 2*rms:
        print(frame,"no clear outlier",peaks)
        continue
    print(frame,'raw',len(peaks),'rms',round(raw,2),'discard',peaks[index],
          'fitted rms',round(rms,2),'nosings',len(peaks)-1,np.delete(peaks,index))
