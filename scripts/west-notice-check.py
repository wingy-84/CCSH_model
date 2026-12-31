"""Track the purple notice in the 121318 sequence at common 640x360 size.

Uses the central part of the upper landing to exclude the purple court
railings. The mask is specific to these frames, not a general detector.
No crop, camera changes or modifications of the source images.
"""
from pathlib import Path
import numpy as np
from PIL import Image


def notice(path):
    with Image.open(path) as source:
        a = np.array(source.convert('RGB').resize((640,360)), dtype=float)
    r, g, b = a.transpose(2,0,1)
    rows, cols = np.indices(b.shape)
    mask = (b-r>15) & (b-g>20) & (r>g) & (rows<150) & (cols>130) & (cols<400)
    y, x = np.where(mask)
    if len(x)<40:
        return None
    return np.array([np.median(x),np.median(y),len(x)],dtype=int)


if __name__ == '__main__':
    dest = Path('references/west374')
    print('frame  source(x,y,pixels)  before  after  difference(x,y)')
    for i in (179,180,181,183):
        src = notice(dest/f'hall{i}.png')
        old, new = (notice(dest/v/f'hall{i}.jpg') for v in ('before','after'))
        if src is None or new is None:
            raise SystemExit(f'Notice not detected in source or revised frame {i}')
        print(i, src, old, new, new[:2]-src[:2])
