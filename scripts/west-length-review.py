"""Compare the approach at equal distances from the riser. No cropping or zoom."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess,sys
root=Path(sys.argv[1])
video=next(Path('references/buildings/20261217').glob('*121318*mp4'))
shots=[(117,'threshold'),(121,'riser'),(123,'pass'),(125,'aisle'),(127,'grille'),(131,'approach131'),(134,'turn134'),(137,'head')]
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(video),'-vf',
    'select='+'+'.join(f'eq(n\\,{n})' for n,_ in shots),'-fps_mode','vfr',str(root/'frame%d.png')],check=True)
for lo,hi,name in [(0,5,'approach'),(5,8,'steps')]:
    cols=3 if lo==0 else 2
    sheet=Image.new('RGB',(480*cols,296*(hi-lo)),'#132935')
    draw=ImageDraw.Draw(sheet)
    for i in range(lo,hi):
        n,key=shots[i]
        views=[(f'121318 / {n}',root/f'frame{i+1}.png')]
        if cols==3:
            views.append(('Before / 60 deg',root/'before'/f'{key}.jpg'))
        views.append(('After / 60 deg',root/'after'/f'{key}.jpg'))
        for j,(label,path) in enumerate(views):
            x,y=480*j,296*(i-lo)
            draw.text((x+8,y+6),label,fill='white')
            im=Image.open(path)
            im.thumbnail((480,270))
            sheet.paste(im,(x,y+26))
    sheet.save(root/f'{name}.jpg',quality=94)
