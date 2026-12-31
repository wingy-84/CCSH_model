from pathlib import Path
import subprocess
from PIL import Image, ImageDraw
root=Path('references/west402')
def sheet(label,rows):
    canvas=Image.new('RGB',(1440,294*len(rows)), '#14252e')
    draw=ImageDraw.Draw(canvas)
    for i,(clip,time,key) in enumerate(rows):
        frame=root/f'{clip}-{time}.png'
        if not frame.exists():
            source,=Path('references/buildings').glob(f'20*/*{clip}*.mp4')
            subprocess.run(['ffmpeg','-loglevel','error','-ss',str(time),'-i',source,
                            '-frames:v','1','-vf','scale=640:-2',frame],check=True)
        for j,(file,text) in enumerate([(frame,f'{clip} / {time:.3f}s'),(root/'before'/f'{key}.jpg','Before / 60 deg'),(root/'after'/f'{key}.jpg','After / 60 deg')]):
            im=Image.open(file)
            im.thumbnail((480,270))
            x,y=j*480,i*294
            canvas.paste(im,(x,y+24))
            if key=="carAisle": text+=" / unmatched direction"
            draw.text((x+6,y+4),text,fill='white')
    canvas.save(root/f'{label}.jpg',quality=93)
    canvas.thumbnail((720,1100))
    canvas.save('/tmp/'+label+'.jpg')
sheet('stairs',[(121318,f/30,k) for f,k in zip([116,123,125,127,131,133,141],'threshold pass aisle grille approach131 turn134 nose'.split())])
sheet('court',[(162848,71.65,'gate72')]+[(170957,t,'court'+str(t)) for t in [81,86,90,93]])
sheet('garage',[(162848,76,'bay76'),(162848,78.5,'bay78'),(162848,82,'bay82'),(100416,25.5,'east26'),(162848,95,'down'),(100416,8,'r8'),(162848,196,'carAisle')])
