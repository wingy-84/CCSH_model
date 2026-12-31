"""Measure the narrow grille in 100416 at 99.24 s (NumPy and SciPy)."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import find_peaks

source = next(Path('references/buildings').glob('202612*/*100416.mp4'))
frame = subprocess.check_output([
    'ffmpeg','-loglevel','error','-ss','99.24','-i',str(source),
    '-vf','scale=1280:720,format=gray','-frames:v','1','-f','rawvideo','-'
])
luma = np.frombuffer(frame, dtype=np.uint8).reshape(720,1280)
# Follow the inclined column centres. Sunlight bleeds across the centre
# column. Report every column independently and also their mean profile.
profiles = []
for x in [962,995,1028]:
    profile = np.array([row[x-y//40-6:x-y//40+6].mean() for y,row in enumerate(luma)])
    profiles.append(profile)
for label,profile in zip(('left','middle','right','mean'),profiles+[np.mean(profiles,axis=0)]):
    peaks = find_peaks(profile[108:585],distance=24,prominence=23)[0]+108
    print(label,len(peaks),peaks)
