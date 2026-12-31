"""Full frame reference strips. Run west-review with --reverse-wc,
--west-corners and --depth-walk in reverse/, after/ and rise/ first."""
from pathlib import Path
from PIL import Image,ImageDraw
import subprocess,sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('references/west397')
def sheet(rows,path):
    out=Image.new('RGB',(480*len(rows[0]),296*len(rows)),'#12232d')
    for i,row in enumerate(rows):
        for j,(name,src) in enumerate(row):
            ImageDraw.Draw(out).text((480*j+8,296*i+6),name,fill='white')
            im=Image.open(src)
            im.thumbnail((480,270))
            out.paste(im,(480*j,296*i+26))
    out.save(root/path,quality=94)
def frames(clip,ts):
    video=next(Path('references/buildings/20261218').glob(f'*{clip}.mp4'))
    files=[]
    for t in ts:
        f=root/f'{clip}-{t}.jpg'
        if not f.exists():
            subprocess.run(['ffmpeg','-loglevel','error','-ss',str(t),'-i',str(video),'-frames:v','1','-q:v','2',str(f)],check=True)
        files.append((f'{clip}  {t}s',f))
    return files
sheet([[(f'{k+1}F / {n}',root/'after'/f'{n}{k}.jpg') for n in ('wc','door','left')] for k in (1,2,3)],'levels.jpg')
for i,ts in enumerate(([7,8,9,10,11,12],[13,14,15,17,20,23],[24,25,26,27,28,30])):
    sheet([[ref,('Model / FOV 60',root/'reverse'/f's{t}.jpg')] for t,ref in zip(ts,frames('170957',ts))],f'walk{i+1}.jpg')
if (root/'original'/'s12.jpg').exists():
    ts=range(7,13)
    sheet([[ref,('Model / FOV 60',root/'original'/f's{t}.jpg')] for t,ref in zip(ts,frames('170957',ts))],'original.jpg')
names=['post795','post80','end81','lip82','front83','turn84']
sheet([[ref,('Model / FOV 60',root/'rise'/f'{n}.jpg')] for n,ref in zip(names,frames('100416',[79.55,80.15,81,82,83,84]))],'up.jpg')
