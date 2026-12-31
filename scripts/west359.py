"""Compare complete video frames and matching walk poses without cropping."""
from pathlib import Path
import sys
import subprocess
from PIL import Image, ImageDraw

# Each set pairs a review walk with uncropped source timestamps.
sets = {
    "--upper-strip": (394, [(f"near{n}",n) for n in (125,130,133)]),
    "--both-landings": (393, [("entry125",125),("approach130",130),("approach133",133),("post167",167),("post173",173),("post176",176)]),
    "--side-bay": (392, [("side8485",84.85),("open8555",85.55),("header86",86),("floor8865",88.65),("cross2495",24.95),("cross2563",25.63)]),
    "--depth-walk": (391, [("post795",79.55),("post80",80.15),("end81",81),("lip82",82),("front83",83),("turn84",84),("pair8447",84.47),("cross24",24.6),("cross26",26.5),("cross27",27.5)]),
    "--jamb-pair": (390, [("post795",79.55),("post80",80.15),("lip82",82),("front83",83),("turn84",84),("pair8447",84.47),("side8485",84.85),("open85",85),("header86",86),("floor8865",88.65)]),
    "--rake-walk": (389, [("foot76",76),("step78",78),("post79",79),("post795",79.55),("post80",80.15),("end81",81),("down2775",27.75),("down3035",30.35)]),
    "--return-walk": (388, [("down2775",27.75),("down28",28),("down285",28.5),("down2875",28.75),("down2925",29.25),("down30",30),("down3035",30.35),("rise69",69.5),("rise79",79),("rise80",80)]),
    "--screen-walk": (387, [("marker69",69.5),("marker71",71.55),("rail74",74),("cross26",26.5),("cross27",27.5),("reverse28",28.5),("reverse29",29.5)]),
    "--top-rise": (386, [("climb79",79),("climb80",80),("climb81",81),("slats",82.78),("cross24",24.6),("cross25",25.5),("cross26",26.5),("cross27",27.5)]),
    "--sign-walk": (385, [("post160",160),("post162",162),("post167",167),("exit173",173),("exit176",176)]),
    "--window-walk": (384, [("leaf",116.1),("upper",117.1),("window",118.55),("mirror",119.1)]),
    "--gallery-walk": (383, [("hall",119.6),("east",121),("turn",122)]),
    "--sink-walk": (382, [("east115",115.1),("sink115",115.6),("leaf116",116.1),("upper117",117.1),("mirror119",119.1),("hall120",119.6)]),
    "--wall-profile": (381, [("square",98.16),("corner98",98.4),("pan98",98.94),("return99",99.2),("control",98.4)]),
    "--grille-bay": (380, [("near",98.4),("pivot",99.2),("panel",103.8)]),
    "--pocket": (379, [("near",98.4),("pivot",99.2),("panel",103.8)]),
    "--foot-walk": (379, [(f"post{n}",n) for n in (160,161,162,163,167)]+[("hall173",173),("hall176",176)]),
    "--landing-bed": (378, [("gripWide",156),("gripSide",158),("signEnd",163),("footGrip",167)]),
    "--landing-lights": (377, [(f"hall{n}",n) for n in (173,176,179,183,186)]),
    "--tile-climb": (375, [(f"turn{n}",n) for n in (49,51,54,56,60,62,65,68)]),
    "--notice-turn": (374, [('hall179',179),('hall180',180),('hall181',181),('hall183',183),('t20',20),('t23',23),('t29',29),('t37',37),('t51',51)]),
    "--jamb-walk": (373, [(f"hall{n}",n) for n in (173,176,179,180,181,183,186,191)]),
    "--wood-turn": (372, list(zip(("wideTimber","acrossTimber","edgeTimber","towardTimber","nearTimber","topTimber"), range(10,21,2)))),
    "--landing-fit": (371, [('farCab',236),('nearCab',239),('postCab',241),('wallRight',112.50),('noticeWall',253),('endWall',254),('woodWall',255)]),
    "--cheek-walk": (370, [('farCab',236),('postCab',241),('wallLeft',112.16),('wallRight',112.50),('noticeWall',253),('endWall',254),('woodWall',255)]),
    "--cabinet-walk": (369, [('farCab',236),('nearCab',239),('postCab',241),('cheekCab',253),('frontCab',254)]),
    "--pier-survey": (368, [('approachPier',233),('eastPier',236),('farPier',178),('doorPier',180),('nearPier',182),('tilePier',184)]),
    "--lobby-return": (367, [('through',257),('apronView',258),('pair',214),('doorway',259),('insideDesk',262)]),
    "--north-lobby": (366, [('cornerView',173),('switchView',176),('seamView',179),('pierView',181),('bayView',183),('openingView',186),('galleryView',191)]),
    "--exit-turn": (365, [('gripWide',156),('gripNear',157),('gripSide',158),('signEnd',163),('footGrip',167),('northExit',176)]),
    "--descending": (364, [('nose',138),('turning',145),('crossing',149),('bend',152),('half',156)]),
    "--cross-soffit": (363, [('whole',20.65),('wall',23.3),('low',72.95),('climb',73.5),('rise',74.1)]),
    "--wall-turn": (359, [('near',98.4),('pivot',99.2),('panel',103.8),('lookBack',165)]),
    "--rail-turn": (360, [('rising',100.0),('start',101.58),('close',102.5),('front',102.9)]),
    "--side-flight": (361, [('cross',99.65),('side',100.12),('first',101.58),('back',156)]),
    "--well-side": (362, [('approach',12.0),('overhead',16.4),('side',20.65),('wall',23.3),('outside',74.1)]),
}
version,frames = sets[sys.argv[1] if len(sys.argv)>1 else "--wall-turn"]
dest = Path(f"references/west{version}")
columns = 2 if version==373 else 3
sheet = Image.new('RGB',(480*columns,300*len(frames)),'#12232d')
draw = ImageDraw.Draw(sheet)
for i,(name,t) in enumerate(frames):
    still = dest / (name+'.png')
    if version in (385,393,394) or version in (364,365,366,367,368,369,372,373,374,375,377,378) or (version==379 and sys.argv[1]=="--foot-walk") or (version in (370,371) and t>=230) or name in ('lookBack','back'):
        clip = '140832' if version in (372,375) or (version==374 and name.startswith('t')) else '140600' if version in (367,368,369,370,371) and t>=230 else '121318'
        source = next(Path('references/buildings/20261217').glob(f'*{clip}*.mp4'))
        args = ['-i',str(source),'-vf',rf'select=eq(n\,{t})']
        caption = f'{clip}  frame {t}'
    else:
        clip = ('162848' if name=='outside' else '170957') if version==362 else '170957' if version in (386,387,388,389,391,392) and name.startswith(('cross','reverse','down')) else '100416'
        if version==363 and name in ('whole','wall'):
            clip = '170957'
        source = next(Path('references/buildings').glob(f'202612*/*{clip}.mp4'))
        args = ['-ss',str(t),'-i',str(source)]
        caption = f'{clip}  {t}s'
    subprocess.run(['ffmpeg','-loglevel','error','-y',*args,'-frames:v','1',str(still)],check=True)
    for j,(label,path) in enumerate([(caption,still),(str(version-1),dest/'before'/f'{name}.jpg'),(str(version),dest/'after'/f'{name}.jpg')][:columns]):
        draw.text((j*480+7,i*300+7),label,fill='white')
        frame = Image.open(path)
        frame.thumbnail((480,270))
        sheet.paste(frame,(j*480,i*300+30))
sheet.save(dest/('pocket.jpg' if '--pocket' in sys.argv else 'focus.jpg'),quality=94)
