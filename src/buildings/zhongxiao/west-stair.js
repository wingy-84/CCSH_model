import {approachShift,galleryFace,wcCorner,wcMove,westRestroom} from './west-restroom.js'
import {basementStone,basementRiser} from '../../materials/finishes.js'
import {passageCut,passageMove,whitePassage} from './white-passage.js'
import {Shape,ExtrudeGeometry,InstancedMesh,Matrix4,Vector2,LatheGeometry,TorusGeometry,CylinderGeometry,Vector3,BoxGeometry,Mesh,MeshStandardMaterial,MeshBasicMaterial} from 'three'

// Facing west at the cabinet wall: white-tiled stair on the right (north),
// perforated stair on the left (south). Plan distances and risers estimated.
// 140600 235–255, 121318 174–188. Return pier stands clear of
// the cupboard wall. Local dimensions are perspective estimates.
// From the switch-wall edge to the west side of the pier, the
// joint fit for 121318 frames 179–181 gives about 1.66 m.
const pierX=-57,pierWidth=.50,pierEast=pierX+pierWidth/2
// 140600 233–239, 253–255. Keep the cabinet independent of
// the through route. Its north end meets the white stair cheek.
const pierSouth=35.04,pierNorth=34.14,cabinetX=-59.42
// 100416 111–113 s. Set the cabinet out from the finished face
// of the west cheek, with all three bays on the landing side.
// The lower flight has its own start. The upper threshold and timber
// gallery stay on the existing bay. See west-cabinet-fit.py.
const lowerStart=30.4,run=.285,lowerCount=4,lowerEnd=lowerStart+lowerCount*run
const cheekFront=lowerEnd+.085,cabinetEnd=34.27
// The 2F west cheek and taller tiled return have different edges
// in 121318 frames 179–183. Keep the 3F flight independent.
const westCheek=-58.73,westTread=westCheek+.09,eastTread=-56.29
const treadCenter=(westTread+eastTread)/2,treadWidth=eastTread-westTread
const jambEdge=westTread-.32
const cabinetWidth=cabinetEnd-cheekFront,cabinetZ=(cheekFront+cabinetEnd)/2
const bayPitch=(cabinetWidth-.024)/3
const cabinetFront=cabinetX+.04,cabinetStop=cabinetFront+.25
const pierZ=(pierSouth+pierNorth)/2,pierDepth=pierSouth-pierNorth
const bottleZ=pierZ+.034
const base=3.7,top=7.4,axis=33.26
// 140832 97–100: four risers at the upper end. The lower count is
// independently provisional because the stone cheek obscures the ends.
const upperCount=4,thresholdRise=base/22
const lowerLevel=base-lowerCount*thresholdRise
const thresholdCount=k=>k===1?lowerCount:upperCount
// 140832 90–98: table beyond the short flight, doors on the return.
const upperGrip=-58.59
const extension=1.75
export const inTableBay=(x,z)=>x>=-56.65&&x< -53.9&&z>=26.85&&z<31.06
// 121318 125–179, 211–214: preserve the door plane and move both
// flights together. Estimated from the two views, not a surveyed setback.
// The first 2F run sits over the lower east–west run. Leave the
// screen just outside the ground floor landing at z=45.5.
export const southRunOffset=6
const shift=southRunOffset
// 121318 155–163. The visible strip ends at the cleaning tools.
// The continuation beyond the grille is not established.
// 100416 99.24 s: fourteen clear openings between the sill and beam.
// Each opening shares its pitch with the adjacent courses.
const narrowPitch=.20,screenRight=-57.70,screenLeft=screenRight+3*narrowPitch,jambFace=-58.85
// 121318 frame 214, 140600 frame 258. The front return is about
// half the double doorway. Use both ends of the finished partition to place the lights.
const wallStart=36.48,returnFace=-57.28
// Restroom landing from the cabinet wall to the stair screen.
const bayStart=wcCorner.z,bayEnd=wcCorner.screen,bayFace=wcCorner.west
// 121318 160–163: the tool corner lies roughly 2 m south of
// the stair spine. 100416 99–104 s: the three-column strip sits
// beyond the jamb, under its own lintel. Only 2F steps out.
export const pocketDepth=1.12
const recessZ=38.18+shift+pocketDepth,stripX=-57.68,panX=-56.53
// 100416 118.55 s. Preserve the stair jamb and derive the hinge
// and shoulder clearance from a single leaf width.
const leafWidth=.85,curtainX=-56.22+leafWidth
export const westCut=[-64.2,-55.8,base-.06,10.72,26.7,39.82+shift]
// Recess the generic solid wing behind the two perforated faces.
export const westRecesses=[
 [wcCorner.west-.14,-64.19,7.2,10.72,34.54,bayEnd],
 [wcCorner.west-.14,-57.13,10.93,14.46,34.54,bayEnd],
 [wcCorner.east,-57.28,10.93,14.34,33.48,34.54],
 passageCut(lowerLevel),
 [jambFace,-55.8,base-.21,10.72,39.8+shift,39.82+shift+pocketDepth],
 // 100416 02:54. The transom and glazed leaves share a single interior.
 [-59.4,-56.65,lowerLevel,lowerLevel+2.70,17.75,20.25],
 // 140832 4–10. Cut back the generic raised tile layer at the timber strip.
 [-55.8,-53.9,base-.044,base+.039,31.018,32.14],
 // 140832 9–12. Keep the existing full-height pier at the next bay.
 [-55.8,-53.09,base+.039,base+1.34,31.485,31.815],
 [-55.8,-52.16,base-.044,base+.039,32.14,34.02],
 // Remove the last thin remnant of the generic shoe rack.
 [-55.82,-52.16,base+.042,base+.70,33.90,34.03],
 [-64.2,-59,base-.32,base,35.52+shift,39.52+shift],
 // 121318 205–214 / 140832 0–6: recessed wash area across the gallery.
 [-55.82,-52.16,3.698,6.99,34.02,36.87],
 [-55.81,-52.25,base-.045,6.99,36.86,40.08],
 // 121318 96–119. The west parapet looks outside, not into another bay.
 [-78,-64.19,6.89,10.74,31.16,34.54],
 // Clear the old window strip and expose only the portion visible from the hall.
 [-48.14,-43.4,7.395,7.415,34.14,34.36],
 [-55.8,-48.14,7.399,7.451,31.55,34.61],
 [-55.81,-48.14,7.45,10.51,33.96,34.65],
 [-55.81,-48.14,7.41,10.51,34.6,37.94+approachShift],
 [-55.81,-49.78,7.399,10.49,31.48,32.15],
 [-55.81,-48.12,7.46,10.42,30.96,31.52],
 // 140832 75–78: half-landing recess. 90–96: air well behind desks.
 [-65.04,-64.19,lowerLevel-2.08,base,27.1,28.36],
 [-65.4,-64.19,4.81,7.26,27.78,28.94],
 [-55.81,-47.68,6.46,10.14,24.2,30.97],
 [-64.2,-59,lowerLevel-2.1,lowerLevel,26.7,29],
 // 140600 frame 246. The north sightline from the dark gallery passes
 // over the timber strip, through an opening in the old classroom facade.
 [-56.14,-53.88,base-.12,6.48,30.99,32.51],
 [-49.34,-47.68,lowerLevel+1.04,lowerLevel+3.18,11.2,30.97],
 [-64.2,-55.8,lowerLevel-.22,base,26.7,32.15],
 [-65.15,-64.19,base,10.68,35.54+shift,40.32+shift],
 [-64.2,-55.82,base,10.68,39.8+shift,40.32+shift]
]
// 140832 15–23 and 50–60. Keep the rear threshold fixed and give
// the stair foot more room beside the table. This is an estimate.
const courtApron=.58
// 121318 144–151: a transverse descent separates the two turns.
// Keep the 22-riser total provisional. Four rises span three exposed treads.
const crossCount=4,crossSpan=(crossCount-1)*run/2
const stairs=[
 // 140832 frames 51, 54, 56. Thirteen nosings from the white
 // landing to the extinguisher. The opposite run is inferred from
 // the common landing. The four short approach steps stay independent.
 {court:true,center:29,side:-1,n:13,pitch:.24},
 {court:false,center:37.52+shift,side:-1,n:9,pitch:run}
].map(s=>{
 const low=s.court?lowerLevel:base,landing=top-(s.court?upperCount*thresholdRise:0)
 const rise=(landing-low)/(2*s.n+(s.court?0:crossCount))
 const edge=-59-(s.court?courtApron:0)
 return {...s,edge,rise,low,mid:(low+landing)/2,landing,turn:edge-s.n*s.pitch}
})
const stairAt=z=>stairs[Number(z>axis)]
const risers=(d,n,pitch=run)=>Math.max(0,Math.min(n,Math.ceil(d/pitch)))
export function westY(k,x,z){
 if(k===2&&x>=bayFace&&z>=34.64&&z<=bayEnd)return top
 const s=stairAt(z),edge=s.edge
 if(k===1&&x>cabinetX&&Math.abs(z-axis)<1.01)return base
 if(k===1&&x>=-59.75&&z>=34.9&&z<35.2+shift)return base
 if(x>edge){
  const count=thresholdCount(k)
  const start=k===1?lowerStart:31
  if(k===1&&z<31.06&&x> -56.2)return s.low
  if(k===1&&s.court&&x<westCheek-.09&&z<lowerEnd)return s.low
  if(s.court&&z<start+count*run)return (k===1?s.low:s.landing)+risers(z-start,count)*thresholdRise
  return k*base
 }
 if(s.court&&k===1&&z<s.center)return s.low-risers(edge-x,s.n,s.pitch)*s.rise
 if(x<=s.turn){
  if(s.court)return s.mid
  const d=z-s.center+crossSpan
  return s.landing-(s.n+(d<=0?0:Math.min(crossCount,1+Math.floor(d/run))))*s.rise
 }
 const delta=risers(edge-x,s.n,s.pitch)*s.rise
 return (z-s.center)*s.side>0?s.landing-delta:s.low+delta
}

// Use the floor only at the throat of each flight. Both runs and the
// intermediate landing share a continuous height field inside the stairwell.
export function westMove(k,x,z,u,v){
 // 3F gallery extends to the new stone strip. The office remains closed.
 if(k===2&&v>=33.50&&v<34.14+approachShift&&u>=-59.0&&u< -48.14)
  return u> -58.59&&u< -48.44?2:0
 if(k===2&&v>=34.14+approachShift&&v<37.94+approachShift&&u> -57.28&&u< -48.14)return 0
 const corner=wcMove(k,u,v)
 if(corner!==null)return corner
 if(k===1){
  if(u> -56.60&&u< -55.90&&v>lowerStart-.20&&v<31.06)return 0
  if(u<=westTread+.37&&u>cabinetX-.4&&v>lowerStart-.2&&v<cheekFront+.23)return 0
  if(Math.abs(u-pierX)<pierWidth/2+.23&&v>pierNorth-.23&&v<pierSouth+.24)return 0
  if(u<=-58.4&&v>=cheekFront+.23&&v<34.64)return u>cabinetStop?1:0
  if(u< -58.43&&u> -60.1&&v>=34.64&&v<35.73)return 0
  if(u< -58.63&&u> -60.14&&v>=35.73&&v<36.76)return 0
  if(u>pierX&&u<pierEast+.40&&Math.abs(v-bottleZ)<.31)return 0
  // The gallery side of the guard widens before the return flight.
  if(u>=-59.75&&u< -58.5&&v>=34.9&&v<35.2+shift)return 1
  // No walkable alcove behind the curtain-door jamb.
  if(u>=returnFace-.27&&u<returnFace+.16&&v>36.04&&v<40.3)return 0
  // Open eastern leaf. Keep the landing separate from the stair on the west.
  if(u>=-57.55&&u< -52.08&&v>36.04&&v<40.3){
   const dx=u-curtainX
   if(v<37.72)return dx>.21&&dx<leafWidth-.31?1:0
   return v<39.04&&u> -55.42&&u< -52.68?1:0
  }
  if(u>=-57.55&&u< -52.08&&v>=33.5&&v<36.88){
   // The projecting tray reaches z=33.932. Preserve shoulder clearance.
   if(u> -53.29&&v>33.70)return 0
   return 1
  }
  const open=passageMove(u,v)
  if(open!==null)return open?1:0
 }
 if(k===2&&inTableBay(u,v)){
  if(u> -56.25&&v>30.03)return 0
  if(v<27.52&&u> -56.28)return 0
  if(u> -57.73+extension||v<27.35)return 0
  return 2
 }
 if((k!==1&&k!==2)||u> -56)return null
 const s=stairAt(v),edge=s.edge,offset=(v-s.center)*s.side

 if(u>edge){
  if(x<=edge&&!(s.court&&k===1))k=offset>0?2:1
  if(k===2&&!s.court&&v>=s.center+1.34){
   // Keep the three-column end bay on the same level as the cabinet.
   if(v>s.center+2.08+pocketDepth-.35||u>returnFace-.27||u<jambFace+.35)return 0
   if(v>s.center+1.83+pocketDepth-.36&&u< -58.20)return 0
   return 2
  }
  if(k===1&&!s.court&&v>=s.center+1.66){
   if(u<jambFace+.24||v>recessZ+1.01||u>panX-.41)return 0
   if(u>returnFace-.27&&v<recessZ+.26)return 0
   return 1
  }
  if(u>=-56.25)return k===2?(v>32.56&&v<33.5?k:0):Math.abs(v-axis)<.43?k:0
  if(k===2&&u<upperGrip+.23&&v>=29.1&&v<=32.58)return 0
  if(k===2&&u< -58.4&&v>32.22&&v<33.05)return 0
  if(k===2&&v>=36.1&&(u>returnFace-.27||u< -58.22&&Math.abs(v-37.69-shift)<.47))return 0
  if(k===2&&u< -58.44&&v>34.22&&v<35.88)return 0
  if(Math.abs(v-axis)<.89)return u> -58.59?k:0
  if((s.court?offset:-offset)>1.66)return 0
  if(u< -58.72&&(Math.abs(offset)>1.64||(k===1?(s.court?Math.abs(offset)<.28:offset>-.28):offset<.28)))return 0
  if(u> -56.65&&Math.abs(v-axis)>1.21)return 0

  if(k===1&&s.court&&(v<27.95||v>=lowerStart-.2&&v<32.39&&u> -56.6))return 0
  if(k===1&&v>34.35&&u> -57.55)return 0
  if(k===1&&u< -58.65&&v>35.32&&v<37.76+shift)return 0
  if(k===2&&v>=34.14+approachShift&&v<36.1+approachShift){
   // The opening narrows at the extinguisher, then at the stair return.
   if(u>(v>35.17+approachShift?-57.82:-57.57))return 0
  }
  if(u> -56.94&&v>34.66&&v<35.92)return 0
  return k
 }
 if(Math.abs(offset)>1.66||u<(s.court?-63.83:-63.59))return 0
 if(s.court){
  if(Math.hypot(u+63.78,v-30.66)<.32)return 0
  if(k===1&&z<s.center){
   if(offset<.28)return 0
   return 1
  }
  if(x>edge&&offset<.28&&k===2)return 0
  if(u>s.turn-.25&&Math.abs(offset)<.28)return 0
  return offset>0?2:1
 }
 if(x>edge&&(k===2?offset<.28:offset>-.28))return 0
 // Only the short flight needs the wider turn envelope. On the
 // straight runs allow the walker to approach the inner guard.
 const innerClearance=u<s.turn+.25?crossSpan+.16:.38
 if(u>s.turn-.46&&Math.abs(offset)<innerClearance)return 0
 // Switch at the transverse flight so that the return uses the 3F
 // surface above the 2F landing, even at identical plan coordinates.
 return offset>0?2:1
}

export function westStair(b,scene,stoneMap=null,step=b,timberEast=-53.9){
 const tile=0xe4e0d8,stone=0x9c9990,wood=0x774634,steel=0xa1a5a6,grey=0x585b61
 const slab=(x,y,z,w,d,c=stone)=>b(x,y-.105,z,w,.21,d,c)
 const stoneStep=(x,y,z,w,d)=>step(x,y-.04,z,w,.08,d,stone)
 const railMat=new MeshStandardMaterial({color:0x683e2d,roughness:.31})
 // 140832 59,64,85: turned timber on metal shoes. Scale each post
 // between the actual tread and the underside of the sloping handrail.
 const profile=[[.021,0],[.021,.06],[.029,.073],[.029,.106],[.023,.12],
  [.018,.19],[.022,.27],[.034,.33],[.034,.38],[.022,.44],[.018,.52],
  [.021,.61],[.03,.69],[.03,.73],[.021,.77],[.018,.86],[.025,.9],[.025,1]]
 const spindleGeometry=new LatheGeometry(profile.map(([r,h])=>new Vector2(r,h)),12)
 const timberPosts=[]
 function spindle(x,h,z,railY){
  tube([x,h,z],[x,h+.175,z],.014)
  tube([x,h,z],[x,h+.022,z],.025)
  timberPosts.push(new Matrix4().makeScale(1,railY-h-.17,1).setPosition(x,h+.154,z))
 }
 function handrailTurn(x,h,z,west){
  const bend=new Mesh(new TorusGeometry(.058,.041,10,24,Math.PI),railMat)
  bend.rotation.order='YXZ'
  bend.rotation.x=Math.PI/2
  bend.rotation.y=west?-Math.PI/2:Math.PI/2
  bend.position.set(x,h,z)
  scene.add(bend)
 }
 const metal=new MeshStandardMaterial({color:0x94999b,metalness:.31,roughness:.3})
 function tube(a,b,r=.026){
  const p=new Vector3(...a),q=new Vector3(...b),dir=q.clone().sub(p)
  const mesh=new Mesh(new CylinderGeometry(r,r,dir.length(),12),metal)
  mesh.position.copy(p).lerp(q,.5)
  mesh.quaternion.setFromUnitVectors(new Vector3(0,1,0),dir.normalize())
  scene.add(mesh)
 }
 function incline(x,y,z,length,dy,alongZ,mat){
  if(mat===metal){
   const a=alongZ?0:length/2,d=alongZ?length/2:0
   tube([x-a,y-dy/2,z-d],[x+a,y+dy/2,z+d])
   return
  }
  const rail=new Mesh(new BoxGeometry(Math.hypot(length,dy),.078,.082),mat)
  rail.rotation.order='YXZ'
  rail.rotation.y=alongZ?-Math.PI/2:0
  rail.rotation.z=Math.atan2(dy,length)
  rail.position.set(x,y,z)
  scene.add(rail)
 }
 function screen(x,z,length,alongZ){
  const piece=(u,h,w,t)=>{
   if(alongZ)b(x,h,z+u,.085,t,w,stone)
   else{
    b(x+u,h,z+.009,w,t,.067,0xdad6bd)
    b(x+u,h,z-.0335,w,t,.018,0x807e74)
   }
  }
  if(alongZ){
   // 144–151: pale recessed blocks below a continuous beam. Roughly
   // seven pitches between the upper handrail bend and the wall return.
   const lowPanel=(d,y,w,h)=>{
    b(x,y,z+d,.084,h,w,0x908c7b)
    b(x+.048,y,z+d,.012,h,w,0xc2cfaf)
   }
   for(let i=0;i<=20;i++){
    const d=(i-10)*.2
    lowPanel(d,5.26,.073,3.12)
    piece(d,9.14,.073,3.16)
   }
   for(let i=0;i<=16;i++){
    lowPanel(0,base+i*.195,length,.073)
    piece(0,7.56+i*.1975,length,.073)
   }
   b(x+.018,7.19,z,.15,.78,length,stone)
   b(x+.034,7.604,z,.16,.048,length,0x87867e)
   for(const sign of [-1,1])b(x+.018,7.21,z+sign*1.915,.17,7.02,.17,stone)
  }else{
   const count=Math.round(length/.28)
   // The wide screen stops at the jamb on both floors. 121318
   // 125–133 shows only three narrow columns beside the tool recess.
   const lo=screenRight,hi=screenLeft,outer=x-length/2
   for(let i=0;i<=count;i++){
    const u=length*(i/count-.5)
    if(x+u<jambFace)piece(u,7.21,.093,7.02)
   }
   for(let i=0;i<=25;i++)piece((outer+jambFace)/2-x,base+i*.279,jambFace-outer,.09)
   // Return the wall at the stair jamb. The strip and the tiled
   // floor share a back edge, independent of the screen upstairs.
   const back=z+pocketDepth
   const sill=.11,rows=14,web=.068
   // The upper strip starts at the side wall. Its setback is
   // inferred from the cabinet, not a surveyed outside dimension.
   const left=returnFace-3*narrowPitch
   b((left+returnFace)/2,top+sill/2,back,3*narrowPitch,sill,.15,stone)
   for(let i=0;i<=3;i++)b(left+i*narrowPitch,top+sill+1.4,back,web,2.8,.12,stone)
   for(let i=0;i<=14;i++)b(left+.3,top+sill+i*narrowPitch,back,.6,web,.12,stone)
   b((left+jambFace)/2,top+1.62,back,left-jambFace,3.24,.18,stone)
   b((returnFace-55.8)/2,top+1.62,back,-55.8-returnFace,3.24,.18,stone)
   b(jambFace-.08,top+1.62,z+pocketDepth/2,.16,3.24,pocketDepth+.12,stone)
   b(returnFace+.07,top+1.62,z+pocketDepth/2,.14,3.24,pocketDepth+.18,stone)
   b((jambFace-55.8)/2,top+3.07,back,-55.8-jambFace,.34,.18,stone)
   b((lo+hi)/2,base+sill/2,back,hi-lo,sill,.15,stone)
   for(let i=0;i<=3;i++)b(lo+i*narrowPitch,base+sill+rows*narrowPitch/2,back,web,rows*narrowPitch,.12,stone)
   for(let i=0;i<=rows;i++)b((lo+hi)/2,base+sill+i*narrowPitch,back,hi-lo,web,.12,stone)
   b((hi-55.8)/2,base+1.72,back,-55.8-hi,3.44,.18,stone)
   b(jambFace-.08,base+1.72,(z+back)/2,.16,3.44,pocketDepth+.12,stone)
   b((jambFace-55.8)/2,top-.14,(z+back)/2,-55.8-jambFace,.24,pocketDepth+.18,stone)
   b((jambFace-55.8)/2,top-.01,(z-.08+back+.09)/2,-55.8-jambFace,.02,pocketDepth+.17,0x65666a)
   b((jambFace-55.8)/2,top+3.26,(z+back)/2,-55.8-jambFace,.12,pocketDepth+.18,stone)
  }

 }
 whitePassage(b,lowerLevel,scene)
 for(const k of [1,2,3])westRestroom(k===1?step:b,k)
 for(const k of [1,2]){
  const h=k*base
  // Cross lobby, terminating the long west-facing classroom gallery.
  const lo=k===1?lowerEnd:31+upperCount*run
  slab(-57.4,h,(lo+34.52)/2,3.2,34.52-lo,k===1?0x65666a:0x918c85)
  if(k===1)slab(-61.6,h,axis,5.2,4.52,0x65666a)
  else{
   // One slab under the recess. Do not stack a second floor on the bay.
   slab(-61.6,h,35.03+shift/2,5.2,1+shift,0x65666a)
   // Cap the second-floor ceiling without continuing the walkable slab.
   b(-67.83,6.942,32.85,17.5,.104,3.38,0x999993)
   b(-61.79,h+1.39,34.57,5.07,3.84,.17,0xfff9e6)
   b(-61.64,h+1.39,31.09,5.37,3.84,.14,tile)
   for(const x of [-60.15,-60.69,-61.23]){
    b(x,h+1.98,34.47,.25,1.25,.04,0x51504b)
    b(x,h+1.98,34.44,.015,1.25,.04,steel)
   }
   b(-62.41,h+1.92,31.34,3.42,1.79,.51,0xfffae9)
   b(-62.41,h+1.04,31.36,3.48,.09,.58,stone)
   // 121318 104–116. Exposed side returns beyond the parapet,
   // no extra inner lid below the existing fourth-floor deck.
   for(const [d,x0,x1] of [[34.484,-64.2,-59.26],[31.168,-60.7,-59.16],[31.606,-64.12,-60.7]]){
    for(let x=x0+.18;x<x1;x+=.18)b(x,h+1.83,d,.006,2.84,.008,0xbdbab0)
    for(let y=.54;y<3.21;y+=.11)b((x0+x1)/2,h+y,d,x1-x0,.005,.008,0xbdbab0)
   }
  }
  if(k===1){
   // End the old continuous wall at the reveal, before the equipment screen.
   const jamb=recessZ-.4,roomBack=40.08
   b(-56,h+1.61,(roomBack+jamb)/2,.15,3.22,jamb-roomBack,stone)
  }
  const level=k===1?h:stairs[0].landing
  if(k===2){
   // 121318 104–108: low header at the white stair and a raised
   // end on the gallery rail. Keep the flight clear below the warning edge.
   b(-57.56,h+2.52,31.46,2.57,.94,.2,0x94948e)
   b(-57.56,h+2.91,31.578,2.51,.06,.06,tile)
   b(-57.56,h+2.43,31.58,1.06,.34,.03,0xb6b1a4)
   b(-57.56,h+2.036,31.565,2.57,.096,.045,0x302e2e)
   for(let j=0;j<12;j++){
    const stripe=new Mesh(new BoxGeometry(.105,.095,.011),new MeshStandardMaterial({color:0xe3b258}))
    stripe.position.set(-58.72+j*.21,h+2.036,31.594)
    stripe.rotation.z=-.28
    scene.add(stripe)
   }
   // 140832 97–104: keep the reveal and gallery pipe behind the rail.
   b(-56.04,level+1.69,31.31,.28,3.38,.76,tile)
   for(let j=0;j<7;j++)b(-56.182,level+1.69,31+j*.107,.006,3.38,.008,0xb9b3a6)
   b(-55.78,h+1.63,31.72,.092,3.26,.092,0xcecdc6)
   for(const dh of [.28,1.54,1.91])b(-55.78,h+dh,31.72,.135,.049,.135,steel)
   b(-55.78,h+1.91,31.87,.074,.074,.32,0xcecdc6)
   b(-55.98,h+.575,32.07,.40,1.15,.15,stone)
   b(-55.98,h+1.166,32.07,.41,.033,.16,tile)
   // 140832 126–155: no second deck beyond the corridor railing.
   const bay=(x,...args)=>b(x+extension,...args)
   slab(-55.8+extension/2,level,28.69,extension,3.38,basementStone)
   b(-55.8+extension/2,level+1.69,26.97,extension,3.38,.12,tile)
   // Open east outlook, short sill and a separate door beside the steps.
   bay(-56,level+.14,28.62,.18,.28,3.36,stone)
   // 140832 93–96. The opening is pinched at both ends, above
   // and below the rails. Keep the middle open to the court.
   for(const side of [-1,1]){
    for(let j=0;j<2;j++){
     const width=.44-j*.22,d=28.62+side*(1.68-width/2)
     bay(-56,level+.375+.19*j,d,.18,.19,width,tile)
     bay(-56,level+2.465-.21*j,d,.18,.21,width,tile)
    }
    bay(-56,level+1.42,28.62+side*1.73,.29,2.84,.1,tile)
    bay(-56,level+.927,28.62+side*.6,.048,.217,.036,steel)
   }
   for(const h of [.63,.83,1.06])bay(-56,level+h,28.62,.057,.043,3.37,0x777975)
   for(const d of [28.16,29.08])bay(-56,level+.73,d,.04,.22,.035,steel)
   bay(-56,level+2.97,28.62,.18,.8,3.36,tile)
   // Skirting at the side doors and broom against the far reveal.
   bay(-56.81,level+.089,30.303,1.84,.178,.085,stone)
   bay(-57.55,level+.056,30.243,.093,.112,.047,0x353737)
   bay(-56.32,level+.031,30.08,.26,.062,.071,0x763c35)
   tube([-56.32+extension,level+.06,30.08],[-56.24+extension,level+1.74,30.21],.013)
   for(let i=0;i<13;i++)bay(-56.78,level+.16+i*.245,30.514,1.91,.009,.008,0xaaa69e)
   for(let i=1;i<8;i++)bay(-57.74+i*.24,level+1.68,30.514,.007,3.36,.008,0xaaa69e)
   // Doors run along the south wall, perpendicular to the desk.
   bay(-56.78,level+1.69,30.43,1.92,3.38,.16,tile)
   for(const x of [-57.13,-56.45]){
    bay(x,level+1.16,30.33,.67,2.32,.07,0xc5cecf)
    bay(x,level+1.77,30.28,.56,.89,.035,0x8c9b97)
    bay(x,level+.99,30.26,.025,.16,.03,grey)
    for(const z of [1.64,1.99])bay(x,level+z,30.25,.58,.027,.028,steel)
    for(const dx of [-.105,.105])bay(x+dx,level+1.77,30.25,.023,.89,.028,steel)
   }
   b(-55.93,level+1.69,30.69,.15,3.38,.62,tile)
   bay(-56.86,level+.76,28.5,.69,.036,2.73,0x4c4947)
   bay(-56.86,level+.683,28.46,.055,.09,2.33,steel)
   for(const dz of [27.31,29.63])bay(-56.86,level+.707,dz,.59,.056,.065,steel)
   for(const x of [-57.13,-56.45]){
    bay(x,level+.065,30.285,.67,.125,.022,steel)
    for(const side of [-1,1])bay(x+side*.294,level+1.16,30.28,.031,2.32,.027,0xe0e1dc)
    bay(x,level+1.292,30.279,.61,.043,.028,0xe0e1dc)
   }
   for(const z of [27.32,29.6]){
    bay(-56.86,level+.41,z,.05,.64,.05,steel)
    bay(-56.86,level+.096,z,.76,.037,.045,steel)
    for(const dx of [-.31,.31])bay(-56.86+dx,level+.038,z,.038,.076,.045,grey)
   }
   for(const [i,z] of [27.43,28.2,29.02,28.67].entries()){
    const x=i===3?-56.41:i===0?-57.38:-57.33
    const seat=new Mesh(new CylinderGeometry(.199,.18,.075,20),new MeshStandardMaterial({color:0x393838}))
    seat.position.set(x+extension,level+.44,z)
    scene.add(seat)
    bay(x,level+.236,z,.069,.37,.069,0x222729)
    bay(x,level+.152,z,.095,.157,.095,0x282d31)
    if(i===2){
     bay(x-.17,level+.64,z,.042,.42,.055,0x343534)
     bay(x-.17,level+.774,z,.076,.28,.37,0x393838)
     for(const sign of [-1,1])bay(x-.15,level+.774,z+sign*.187,.057,.217,.043,0x393838)
    }
    for(let k=0;k<5;k++){
     const a=k*Math.PI*.4,dx=.263*Math.cos(a),dz=.263*Math.sin(a)
     tube([x+extension,level+.135,z],[x+extension+dx,level+.089,z+dz],.021)
     bay(x+dx,level+.07,z+dz,.029,.059,.029,grey)
     const wheel=new Mesh(new CylinderGeometry(.035,.035,.042,10),seat.material)
     wheel.rotation.order='YXZ'
     wheel.rotation.z=Math.PI/2
     wheel.rotation.y=-a
     wheel.position.set(x+extension+dx,level+.035,z+dz)
     scene.add(wheel)
    }
   }
   const extinguisher=new Mesh(new CylinderGeometry(.086,.094,.63,16),new MeshStandardMaterial({color:0xb42321}))
   extinguisher.position.set(-57.67+extension,level+.385,27.13)
   scene.add(extinguisher)
   bay(-57.67,level+.24,27.06,.14,.15,.094,0x464444)
   bay(-57.765,level+.49,27.13,.01,.208,.084,0xebe7d8)
   bay(-57.67,level+.746,27.13,.071,.105,.075,0x302c26)
   bay(-57.67,level+.813,27.13,.18,.032,.063,0x392e2c)
   tube([-57.73+extension,level+.763,27.14],[-57.76+extension,level+.72,27.206],.015)
   tube([-57.76+extension,level+.72,27.206],[-57.76+extension,level+.14,27.206],.015)
   b(-57.62,level+1.16,27.025,1.16,2.32,.06,0xbac2bf)
  }else{
   // 140832 frames 12–16. A common seam crosses the stone threshold
   // and timber. The short purple rail ends at this seam without a bend.
   const timberFront=cheekFront+.04,timberBack=31.018,timberSpan=timberFront-timberBack
   // The ramp cut crosses this bay. Install the entire finish after
   // that cut, sharing the ramp landing edge in local coordinates.
   const boardWidth=timberEast+55.8,boardX=timberEast-boardWidth/2
   const boardStep=boardWidth/26
   step(boardX,h-.058,timberBack+timberSpan/2,boardWidth,.092,timberSpan,0x4e3932)
   for(let i=0;i<26;i++)
    step(-55.8+(i+.5)*boardStep,h-.006,timberBack+timberSpan/2,boardStep-.004,.012,timberSpan,[0x926e5b,0x805e4c,0x876451][i%3])
   step(boardX,h-.022,(timberFront+32.14)/2,boardWidth,.044,32.14-timberFront,0x65666a)
   b(-53.98,h-.022,33.08,3.64,.044,1.88,0x65666a)
   step(boardX,h+.001,timberFront,boardWidth,.002,.029,0xa9a59a)
   // The upper tread continues in pale stone to the tiled lobby.
   const paleStart=lowerEnd-run
   b(treadCenter,h+.0015,(paleStart+timberFront)/2,treadWidth,.003,timberFront-paleStart,0xc9bda5)
   b(treadCenter,h+.003,timberFront-.012,treadWidth,.002,.019,0x645848)
   // One continuous guard between the timber threshold and the pier.
   // The two metal bars across the lower passage remain visible behind it.
   const left=-54.51,right=-53.01,railZ=32.22
   const center=(left+right)/2,length=right-left
   b(center,h+.268,railZ,length,.536,.17,stone)
   b(center,h+.55,railZ,length,.039,.2,0xccc6b6)
   for(const y of [.71,.87,1.03,1.19])b(center,h+y,railZ,length,.035,.04,0x65578b)
   for(const x of [left,center,right])b(x,h+.871,railZ,.043,.673,.043,0x65578b)
   b(left,h+.865,railZ+.025,.032,.64,.027,steel)
   // 140600 244–249 and 140832 11–16: the short purple return
   // ends on the high stone cheek, beside a tiled pier and downpipe.
   const end=lowerEnd
   const cheekX=-56.2
   b((westCheek-.09-59)/2,h-.105,(lowerStart+end)/2,westCheek-.09+59,.21,end-lowerStart,stone)
   // 140600 240–244. Both cheeks follow the descent before a flat
   // end at the gallery. The purple rail wraps the right end only.
   for(const x of [cheekX,westCheek]){
    // 140600 241–244. The visible cheek has a single continuous
    // terrazzo face, with a flat head at the timber threshold.
    const knee=end-.155,span=knee-lowerStart,depth=base+1.24-lowerLevel
    const face=new BoxGeometry(.18,depth,span)
    const vertices=face.attributes.position
    for(let i=0;i<vertices.count;i++){
     if(vertices.getY(i)>0&&vertices.getZ(i)<0)
      vertices.setY(i,depth/2-.36)
    }
    face.computeVertexNormals()
    // Continuous terrazzo on the raked face, with the same metre scale
    // as the adjoining square-ended block. No separate rail on the cap.
    const {normal,uv}=face.attributes
    for(let i=0;i<vertices.count;i++){
     const u=Math.abs(normal.getX(i))>.5?vertices.getZ(i):vertices.getX(i)
     const v=Math.abs(normal.getY(i))>.5?vertices.getZ(i):vertices.getY(i)
     uv.setXY(i,u*.85,v*.85)
    }
    const cheek=new Mesh(face,new MeshStandardMaterial({color:0xc4c2ba,roughness:.87,map:stoneMap,bumpMap:stoneMap,bumpScale:.004}))
    cheek.position.set(x,lowerLevel+depth/2,lowerStart+span/2)
    scene.add(cheek)
    b(x,base+.62,end-.035,.18,1.24,.24,0xc4c2ba)
    // 140600 252–253. The handrail levels off above the sign,
    // then turns into the stone end. Fix the brackets to the same pitch.
    const sign=x===cheekX?1:-1,grip=x-sign*.22,elbow=end-.315
    tube([grip,lowerLevel+.9,lowerStart],[grip,base+.91,elbow],.022)
    tube([grip,base+.91,elbow],[grip,base+.91,end+.022],.022)
    tube([grip,base+.91,end+.022],[grip+sign*.135,base+.91,end+.022],.022)
    for(const d of [lowerStart+.19,lowerStart+.694]){
     const y=lowerLevel+.9+(base-lowerLevel+.01)*(d-lowerStart)/(elbow-lowerStart)
     tube([grip,y,d],[grip,y-.077,d],.014)
     tube([grip,y-.077,d],[grip+sign*.132,y-.077,d],.014)
     tube([grip+sign*.116,y-.077,d],[grip+sign*.136,y-.077,d],.038)
    }
   }
   b(cheekX,base+.67,end+.089,.194,.9,.015,grey)
   // Seat the purple frame on a solid return, not a projecting sliver.
   b(-56.005,base+.20,end+.044,.352,.40,.223,stone)
   for(const dy of [.43,1.09])b(-56.148,base+dy,end+.097,.032,.034,.076,0x59497b)
   b(-56.005,base+.405,end+.108,.361,.037,.116,0xccc6b6)
   for(const x of [-56.16,-55.86])b(x,base+.76,end+.125,.026,.672,.034,0x59497b)
   for(const y of [.43,.65,.87,1.09])b(-56.01,base+y,end+.125,.325,.028,.034,0x59497b)
   // Lintel below the next short flight and tiled west reveal.
   b((jambEdge-56.135)/2,base+2.65,31.19,-56.135-jambEdge,.68,.36,stone)
   // 140600 242–246. The offset clears the top of the tiled pier.
   const pipeX=-56.007
   tube([pipeX,base,31.2],[pipeX,base+2.57,31.2],.051)
   tube([pipeX,base+2.57,31.2],[pipeX,base+2.68,31.33],.052)
   tube([pipeX,base+2.68,31.33],[pipeX,base+3.23,31.33],.051)
   for(const y of [.28,1.38,2.56]){
    tube([pipeX,base+y-.023,31.2],[pipeX,base+y+.023,31.2],.06)
    b(pipeX,base+y,31.15,.077,.04,.066,0x595a58)
   }
   // Notice on the side of the short level end.
   b(westTread+.013,h+.546,end-.23,.026,.252,.37,0xeae5d9)
   for(const d of [end-.32,end-.14]){
    b(westTread+.029,h+.579,d,.009,.086,.051,0xb34257)
    b(westTread+.029,h+.476,d,.009,.022,.108,0xb34257)
   }
   for(const x of [-55.815,-55.49]){
    b(x,base+.078,31.3,.23,.156,.22,0xb36f51)
    b(x,base+.175,31.3,.26,.05,.25,0xb88061)
    b(x,base+.2,31.3,.21,.028,.19,0x3f632c)
    for(let i=0;i<7;i++){
     const angle=i*2.4,height=(x< -55.7?.31:.076)*(1-.085*i)
     const leaf=new Mesh(new CylinderGeometry(.009,.035,height,5),new MeshStandardMaterial({color:i%2?0x648a39:0x416223}))
     leaf.rotation.order='YXZ'
     leaf.rotation.y=angle
     leaf.rotation.x=.53
     leaf.position.set(x+.052*Math.sin(angle),base+.204+height*.39,31.3+.052*Math.cos(angle))
     scene.add(leaf)
    }
   }

  }
  if(k===2){
   // 140832 102–114: glazed corner, clear passage on the west.
   // Keep posts and court rail fixed. Advance the full office frontage,
   // glazing, sill and equipment together, including non-box meshes.
   westOffice(b,h,scene)
   slab(-51.97,h,34.61+approachShift/2,7.66,approachShift,0x918c85)
   b(-59.12,h+.488,34.56+approachShift/2,.24,.976,approachShift,stone)
   b(-59.12,h+.992,34.56+approachShift/2,.252,.032,approachShift,stone)
   b(-48.14,h+1.6,34.43+approachShift/2,.14,3.2,approachShift,stone)
  }
  if(k===1){
   // The 2F terrazzo sill is laid after the landing cuts in buildTour.
   // 140600 235–240: the east face spans almost two stone courses.
   // Keep the south face fixed at the 121318 camera fit.
   b(pierX,h+1.65,pierZ,pierWidth,3.3,pierDepth,stone)
   for(let j=1;j<=5;j++)
    b(pierX,h+j*.60,pierZ,pierWidth+.01,.011,pierDepth+.01,0x77746b)
   b(pierX,h+.017,pierZ,pierWidth+.007,.034,pierDepth+.007,0x716f67)
   for(const dx of [-.164,.164])b(pierX+dx,h+1.65,pierSouth+.002,.006,3.3,.006,0x858176)
   // A short wall hanger leaves daylight below the cylinder. Its white
   // label faces east, towards the approach from the gallery.
   const bx=pierEast+.085,red=new MeshStandardMaterial({color:0xb52522})
   function can(r1,r2,y,depth,mat){
    const mesh=new Mesh(new CylinderGeometry(r1,r2,depth,20),mat)
    mesh.position.set(bx,h+y,bottleZ)
    scene.add(mesh)
   }
   can(.074,.078,.306,.408,red)
   can(.032,.074,.532,.044,red)
   can(.078,.078,.329,.214,new MeshStandardMaterial({color:0xe2dfd8}))
   can(.026,.033,.579,.05,metal)
   b(bx,h+.615,bottleZ,.042,.026,.142,0x393535)
   b(pierEast+.007,h+.518,bottleZ,.022,.188,.106,0x514947)
   b(pierEast+.045,h+.558,bottleZ,.092,.019,.044,0x514947)
   b(bx,h+.563,bottleZ+.086,.023,.086,.105,0x363235)
   b(bx,h+.361,bottleZ+.116,.022,.374,.024,0x363235)
   b(bx,h+.202,bottleZ+.105,.032,.039,.065,0x95843e)
   b(pierEast+.007,h+.884,bottleZ,.012,.25,.09,0xb32424)
   for(let i=0;i<3;i++)b(pierEast+.015,h+.823+i*.061,bottleZ,.005,.034,.028,0xe3cbbe)
   // 140600 235–241. Three bays of slats, no projecting drawer pulls.
   const cabinetHeight=1.98
   b(cabinetX-.25,h+cabinetHeight/2,cabinetZ,.14,cabinetHeight,cabinetWidth,0x42352c)
   for(const j of [-1.5,-.5,.5,1.5])
    b(cabinetX-.096,h+.99,cabinetZ+j*bayPitch,.174,1.96,.024,0x614130)
   for(let j=0;j<9;j++)for(const col of [-1,0,1]){
    const v=cabinetZ+col*bayPitch,y=h+.16+j*.211
    b(cabinetX+.012,y,v,.046,.177,bayPitch-.015,[0x906749,0x996e51,0x875d42][(j+col+1)%3])
    b(cabinetX+.036,y+.082,v,.006,.009,bayPitch-.016,0xb28a6b)
   }
   b(cabinetX-.14,h+.034,cabinetZ,.36,.068,cabinetWidth,0x494338)
   b(cabinetX-.14,h+cabinetHeight,cabinetZ,.36,.045,cabinetWidth,0x74513f)
   // Short side wall and the rounded screen behind the cabinet.
   const flankEnd=34.90
   b(cabinetX-.11,h+1.57,(cabinetEnd+flankEnd)/2,.25,3.14,flankEnd-cabinetEnd,stone)
   b(cabinetX+.026,h+.765,cabinetEnd+.21,.027,.16,.215,0xbab69e)
   b(cabinetX+.043,h+.77,cabinetEnd+.21,.008,.045,.178,0x6b7a47)
   for(let i=0;i<32;i++){
    const d=(i+.5)*.058
    const rise=d<1?.68:.68*Math.sqrt(1-(d-1)**2/.86**2)
    b(cabinetX-.61,h+cabinetHeight+rise/2,cheekFront+d,.106,rise,.058,0xaaa999)
   }
   // Only the visible length of the canopy is inferred.
   const archStart=cabinetX-.35,archMat=new MeshBasicMaterial({color:0xbbe5cf})
   const ribs=new InstancedMesh(new CylinderGeometry(.016,.016,1,8),metal,88)
   let ribIndex=0
   function canopyRib(x,y1,z1,y2,z2){
    const m=new Matrix4().makeRotationX(Math.atan2(z2-z1,y2-y1))
    m.scale(new Vector3(1,Math.hypot(y2-y1,z2-z1),1))
    m.setPosition(x,(y1+y2)/2,(z1+z2)/2)
    ribs.setMatrixAt(ribIndex++,m)
   }
   for(let i=0;i<10;i++){
    const a=i*Math.PI/20,c=(i+1)*Math.PI/20
    const y=t=>h+2.43+.63*Math.sin(t),d=t=>31.2+.67*(1-Math.cos(t))
    const sheet=new Mesh(new BoxGeometry(3.22,.021,Math.hypot(y(c)-y(a),d(c)-d(a))+.002),archMat)
    sheet.rotation.x=-Math.atan2(y(c)-y(a),d(c)-d(a))
    sheet.position.set(archStart-1.61,(y(a)+y(c))/2,(d(a)+d(c))/2)
    scene.add(sheet)
    for(let k=0;k<8;k++){
     const x=archStart-.45*k
     canopyRib(x,y(a)-.025,d(a),y(c)-.025,d(c))
     if(i===9)canopyRib(x,y(c)-.025,d(c),y(c)-.025,34.68)
    }
   }
   scene.add(ribs)
   const canopy=new Mesh(new BoxGeometry(3.22,.02,2.81),archMat)
   canopy.position.set(archStart-1.61,h+3.06,33.275)
   scene.add(canopy)
   const returnLength=westCheek-.09-cabinetFront
   const returnCenter=cabinetFront+returnLength/2
   const cheekDepth=.24
   b(returnCenter,h+.62,cheekFront-cheekDepth/2,returnLength,1.24,cheekDepth,0xc4c2ba)
   b(returnCenter+.09,h+1.044,cheekFront+.003,returnLength+.18,.012,.006,0x736f66)
   b(returnCenter,h+1.235,cheekFront-.118,returnLength,.012,.238,tile)
   // 140600 frames 253–254. The tiled reveal stands behind the
   // cheek, not on its cap. Keep the cabinet end closed below it.
   const backingWidth=jambEdge-(cabinetX-.32),backingX=jambEdge-backingWidth/2
   b(backingX,h+1.57,31.16,backingWidth,3.14,.32,tile)
   for(let j=0;j<30;j++)b(jambEdge+.003,h+.104*j,31.16,.006,.005,.32,0x918877)
   for(let j=0;j<30;j++)b(backingX,h+.104*j,31.323,backingWidth,.005,.006,0x918877)
   for(let j=1;j<4;j++)b(jambEdge-j*backingWidth/4,h+1.57,31.323,.005,3.14,.006,0x918877)
   b(cabinetX-.14,h+cabinetHeight/2,(31.32+cheekFront)/2,.36,cabinetHeight,cheekFront-31.32,stone)
   // 121318 174–182, 100416 107–109. Preserve the L-shaped
   // return through the arcade trim, flush with the cabinet reveal.
   const eastEnd=wcCorner.east,pipeEnd=34.90
   step((cabinetFront+eastEnd-.16)/2,h+1.62,pipeEnd+.06,cabinetFront-eastEnd+.16,3.24,.12,stone)
   for(let i=1;i<=5;i++)step(eastEnd+.005,h+i*.58,wcCorner.z-1.2,.01,.014,2.4,0x706d66)
   // The 2F cabinet and electrical doors are placed on the finished
   // face in buildTour, after the west stair cutouts have been applied.
  }else{
   // 121318 104–116. The high part turns towards the stair;
   // the lower signed panel continues to the top of the handrail.
   b(-59.12,h+.488,33.61,.24,.976,1.9,stone)
   b(-58.99,h+.037,33.61,.026,.074,1.9,0x817e77)
   b(-59.12,h+.992,33.61,.252,.032,1.9,stone)
   b(-58.86,h+.488,32.71,.46,.976,.15,stone)
   b(-58.86,h+.992,32.71,.46,.032,.16,stone)
   // The sign and the horizontal rail share the same wall face.
   b(-58.82,h+.434,32.138,.24,.868,.993,stone)
   b(-58.82,h+.885,32.138,.246,.034,.993,stone)
   b(-58.692,h+.035,32.138,.016,.07,.993,0x817e77)
   b(-58.665,h+.488,32.603,.07,.976,.064,stone)
   b(-58.692,h+.48,32.46,.014,.245,.31,0xe8e4dd)
   for(const sign of [-1,1]){
    const v=32.46+sign*.071
    b(-58.675,h+.516,v,.01,.079,.041,sign<0?0x635a84:0xae4556)
    b(-58.675,h+.573,v,.01,.025,.035,0xae4556)
    b(-58.675,h+.416,v,.01,.016,.073,0xae4556)
    for(const dy of [-1,1])for(let j=1;j<=3;j++)
     b(-58.675,h+.416+dy*j*.007,v+sign*(.036-j*.009),.01,.014,.012,0xae4556)
   }
  }
  // 2F has its own tiled reveal behind the return and one round
  // riser at the service wall. 3F meets the low gallery wall directly.
  if(k===2){
   b(-59.05,h+1.59,31.44,.22,3.18,.87,tile)
   const riser=new Mesh(new CylinderGeometry(.051,.051,3.26,16),new MeshStandardMaterial({color:0xb42430}))
   const rx=galleryFace+.073,rz=34.48+approachShift
   riser.position.set(rx,h+1.63,rz)
   scene.add(riser)
   tube([rx,h+.14,rz],[rx,h+.14,rz-.208],.017)
   tube([rx,h+.14,rz-.208],[rx,h+.01,rz-.208],.017)
   for(const y of [.22,1.19,2.31])b(rx-.082,h+y,rz,.112,.046,.085,steel)
  }
  if(k===2)b(-56.01,h+1.6,31.8,.34,3.2,.46,stone)

  // 121318 207–214 and 140832 0–3. Curtain doors beside the dark stair.
  if(k===2)for(const dz of [-.46,.46]){
   b(-56.04,h+1.19,36.58+approachShift+dz,.11,2.38,.92,tile)
   for(let j=0;j<10;j++)b(-56.113,h+1.19,36.58+approachShift+dz+(j-4.5)*.079,.04,2.18,.079,j%2?0xb8c9c3:0xd3dcd3)
   b(-56.14,h+.93,36.58+approachShift+dz,.045,.06,.91,tile)
   b(-56.17,h+1.03,36.58+approachShift+dz*.19,.06,.04,.12,steel)
  }
  if(k===1){
   // The mirror and sink face west. The curtained leaves face north.
   // 140600 259–262 and 140832 0–3 show the same leaf open.
   // Only fill the cut in the classroom slab, up to the stair slab edge.
   b(-54.065,h-.105,35.295,3.47,.21,2.55,0x41464d)
   // 116.16 s. Narrow tile joints end at the stone threshold.
   for(let i=1;i<6;i++)b(-55.8+i*.58,h+.001,35.25,.004,.002,2.46,0x666b70)
   for(let i=1;i<5;i++)b(-54.105,h+.001,36.48-i*.58,3.39,.002,.004,0x666b70)
   b(-53.99,h+3.19,35.32,1.18,.06,.13,steel)
   b(-53.99,h+3.155,35.32,1.13,.012,.09,0xe1ded3)
   b(-54.72,h+3.31,35.47,4.94,.18,2.84,stone)
   // 121318 211–214. The jamb ends flush with the stair opening.
   // At mid-height its projected width is about half the paired leaves.
   const cx=curtainX
   b(-52.33,h+1.62,35.3,.16,3.24,2.54,stone)
   // 100416 116–119 s: two sliding upper panes beside the transom.
   // Build the opening in the wall so the joints stop at the jambs.
   const winL=-53.79,winR=-52.71,sill=1.89,head=2.99
   function wallPiece(left,right,bottom=0,end=3.24){
    const x=(left+right)/2
    b(x,h+(bottom+end)/2,36.57,right-left,end-bottom,.18,stone)
    for(let j=1;j<=5;j++)if(j*.61>bottom&&j*.61<end)
     b(x,h+j*.61,36.476,right-left,.012,.01,0x747168)
   }
   wallPiece(returnFace,cx-leafWidth)
   wallPiece(cx+leafWidth,winL)
   wallPiece(winR,-52.25)
   wallPiece(winL,winR,0,sill)
   wallPiece(winL,winR,head)
   const midX=(winL+winR)/2
   for(const y of [sill+.034,head-.034])b(midX,h+y,36.545,winR-winL,.068,.18,tile)
   for(const x of [winL+.025,winR-.025])b(x,h+2.44,36.55,.05,1,.15,steel)
   for(const side of [-1,1]){
    const z=36.555+side*.024
    b(midX+side*.252,h+2.44,z,.472,.964,.016,side<0?0x898659:0x989662)
    b(midX+side*.008,h+2.44,z,.035,.97,.046,tile)
   }
   b(midX,h+sill+.01,36.44,winR-winL+.04,.03,.084,steel)
   for(let j=1;j<=5;j++)b(-52.414,h+j*.61,35.3,.01,.012,2.54,0x747168)
   // 100416 01:56 and 140832 0. Preserve the two transom panels.
   const lintel=2.19,transomH=head-lintel,transomY=lintel+transomH/2
   b(cx,h+3.115,36.57,2*leafWidth,.25,.18,stone)
   for(const side of [-1,1])b(cx+side*leafWidth/2,h+transomY,36.57,leafWidth,transomH,.055,0xb9b8a8)
   for(const dx of [.03-leafWidth,0,leafWidth-.03])b(cx+dx,h+transomY,36.52,.06,transomH,.09,tile)
   for(const y of [lintel,head])b(cx,h+y,36.52,2*leafWidth,.058,.09,tile)
   const span=leafWidth-.01
   for(const open of [false,true]){
    // 100416 116.16 s. The opened leaf shows a plain inner panel.
    const leaf=(u,y,v,w,t,d,c)=>open
     ? b(cx+span-v,h+y,36.54+span-u,d,t,w,c)
     : b(cx-u,h+y,36.54+v,w,t,d,c)
    for(const u of [.032,span-.032])leaf(u,lintel/2,0,.062,lintel-.02,.092,tile)
    for(const y of [.076,.974,lintel-.068])leaf(span/2,y,0,span-.09,.11,.084,tile)
    // Pane behind the folds, including the two narrow margins at the stiles.
    leaf(span/2,lintel/2,open?0:.043,span-.12,lintel-.20,.016,open?0x81938e:0x9daea9)
    if(open){
     leaf(.11,.97,.08,.12,.06,.1,steel)
     continue
    }
    for(let j=0;j<24;j++){
     const wave=Math.sin(j*1.81)+.28*Math.cos(j*.69)
     leaf(span/2+(j-11.5)*(span-.13)/24,lintel/2,.022+.018*wave,(span-.13)/24+.0005,lintel-.20,.028,wave>.5?0xaab9b4:wave<-.45?0xe6ebe1:0xc3d1ca)
    }
   }
   // Visible desk bay only. Its depth is estimated from the doorway.
   const innerFace=returnFace+.16
   slab((innerFace-52.25)/2,h,38.325,-52.25-innerFace,3.51,0x999894)
   b(-54.685,h+3.31,38.475,4.87,.18,3.21,stone)
   b(-52.33,h+1.62,38.325,.16,3.24,3.51,stone)
   b(-54.685,h+1.62,40,4.87,3.24,.16,0x979589)
   b(-54.685,h+2.31,39.90,4.66,.84,.034,0xdfeadf)
   for(let i=0;i<=6;i++)b(-57.01+i*.775,h+2.31,39.87,.044,.86,.05,steel)
   // Square light grid visible above the desk, behind the open leaf.
   for(let j=1;j<5;j++)b(-54.685,h+1.89+j*.168,39.85,4.66,.039,.036,0xa29e8e)
   for(let j=1;j<24;j++)if(j%4)b(-57.01+j*.775/4,h+2.31,39.85,.041,.84,.036,0xa29e8e)
   for(const x of [-56.25,-54.81,-53.37]){
    b(x,h+.75,39.59,1.41,.055,.64,0x91785d)
    for(const dx of [-.65,.65])b(x+dx,h+.36,39.59,.052,.72,.56,steel)
    b(x,h+.89,39.69,.065,.23,.08,grey)
    b(x,h+1.14,39.69,.59,.35,.064,0x252834)
   }
   b(-55.66,h+.64,38.24,.065,1.28,1.26,0x456596)
   for(const z of [37.61,38.87])b(-55.66,h+.66,z,.083,1.32,.065,steel)
   b(-56.36,h+.64,38.87,1.33,1.28,.06,0x49587b)
   b(cx-.117,h+.974,36.462,.113,.057,.09,0x8b7752)
   b(cx-.058,h+1.298,36.454,.023,.24,.045,steel)
   b(cx,h+.012,36.441,2*leafWidth+.03,.024,.27,stone)
   b(-54.30,h+2.10,36.443,.32,.163,.065,0x453e37)
   b(-54.30,h+2.10,36.406,.29,.13,.014,tile)
   b(-54.18,h+1.33,36.44,.14,.09,.05,tile)
   // 121318 207–210 and 100416 115–116 s. Keep the aisle face
   // of the dispenser flush with the side wall, clear of the mirror.
   const dark=0x383d41,caseGrey=0x787d81,basin=0xc1b095
   b(-52.66,h+.89,34.27,.49,1.74,.46,caseGrey)
   b(-52.66,h+.049,34.27,.45,.098,.42,dark)
   b(-52.66,h+1.21,34.024,.455,.99,.03,tile)
   b(-52.66,h+1.05,34.003,.31,.38,.018,dark)
   b(-52.66,h+.845,33.985,.39,.06,.106,steel)
   b(-52.66,h+1.48,34.003,.28,.14,.016,0x48545a)
   for(const y of [1.16,1.58])b(-52.913,h+y,34.27,.012,.29,.24,0xcdc9bc)
   for(let j=0;j<7;j++)b(-52.913,h+.275,34.19+j*.026,.012,.19,.012,dark)
   const washZ=35.16
   b(-52.46,h+1.42,washZ,.075,1.03,.82,steel)
   b(-52.505,h+1.42,washZ,.02,.995,.78,0x9cafa9)
   b(-52.72,h+.75,washZ,.62,.075,.81,basin)
   b(-52.72,h+.79,washZ,.46,.008,.64,0xa5947c)
   for(const z of [washZ-.36,washZ+.36])b(-52.72,h+.83,z,.62,.10,.09,basin)
   for(const x of [-52.99,-52.46])b(x,h+.83,washZ,.08,.10,.64,basin)
   tube([-52.72,h+.795,washZ],[-52.72,h+.798,washZ],.033)
   tube([-52.5,h+.85,washZ],[-52.5,h+1.02,washZ],.027)
   tube([-52.5,h+1.02,washZ],[-52.65,h+1.02,washZ],.022)
   tube([-52.72,h+.71,washZ],[-52.72,h+.47,washZ],.028)
   tube([-52.72,h+.47,washZ],[-52.41,h+.47,washZ],.028)
   // Adjacent metal unit on a separate stand, with a raised rear panel.
   const unit=36.03
   b(-52.71,h+.74,unit,.53,.55,.53,caseGrey)
   for(const x of [-52.94,-52.49])for(const z of [unit-.22,unit+.22])
    b(x,h+.23,z,.038,.46,.038,steel)
   b(-52.71,h+.455,unit,.56,.034,.56,steel)
   b(-52.985,h+.74,unit,.024,.42,.42,dark)
   for(const y of [.59,.86])b(-53.005,h+y,unit,.02,.018,.38,steel)
   b(-52.49,h+1.09,unit,.08,.15,.47,steel)
   b(-52.537,h+1.09,unit,.016,.06,.32,dark)
  }
 }
 for(const s of stairs){
  const {center:z,edge,side,n,low,mid,landing,rise,turn,court,pitch}=s
  const wall=court?tile:stone
  const z0=z+(court?2:-2)
  const width=-55.8-edge
  if(court)slab(edge+width/2,low,z,width,4,basementRiser)
  else{
   const north=z-2,end=z+2+pocketDepth
   const pocket=.54
   slab(edge+width/2,low,(north+recessZ-pocket)/2,width,recessZ-pocket-north,stone)
   slab((edge-57.12)/2,low,recessZ-pocket/2,-57.12-edge,pocket,stone)
   slab(-56.46,low,recessZ-pocket/2,1.32,pocket,0x686974)
   slab((edge+stripX)/2,low,(recessZ+end)/2,stripX-edge,end-recessZ,stone)
   // Flush dark tile field, with the last row tucked under the screen.
   const w=(-55.8-stripX)/6,d=(end+.08-recessZ)/5
   b((stripX-55.8)/2,low-.112,(recessZ+end+.08)/2,6*w,.196,5*d,0x777982)
   for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    const shade=[0x686974,0x71727d,0x797b86,0x80828c,0x878996][j]
    b(stripX+(i+.5)*w,low-.009,recessZ+(j+.5)*d,w-.005,.018,d-.005,shade)
   }
   b(-57.4,low+.038,end+.022,3.2,.076,.12,stone)
   b(-55.85,low+1.72,end+.03,.12,3.44,.15,stone)
  }

  if(court){
   slab(edge+(width+.027)/2,landing,z,width-.027,4,basementStone)
   // 140832 94. Metal facing at the foot of the four upper steps.
   b(-57.4,landing+thresholdRise/2,31.01,3.2,thresholdRise,.02,0xa9afb3)
   for(let j=0;j<8;j++)b(-58.75+j*.34,landing+.087,30.9994,.014,.014,.0016,0x45484b)
   // 140832 98–102: rail brackets are fixed to the solid cheeks.
   for(const sign of [-1,1]){
    const x=sign===1?-56.27:upperGrip
    if(sign>0){
     b(x+.16,landing+.81,31.59,.16,1.62,1.28,tile)
     b(-56.073,landing+1.32,30.69,.21,2.64,.62,tile)
     b(x+.16,landing+1.635,31.59,.18,.04,1.28,tile)
    }else{
     const seam=32.138-.993/2,span=seam-31
     b(-58.82,(landing+top)/2,31.77,.24,top-landing,1.54,stone)
     b(-58.82,top+.434,31+span/2,.24,.868,span,stone)
     b(-58.82,top+.885,31+span/2,.246,.034,span,stone)
    }
    const end=31+upperCount*run,yTop=top+.9
    const reach=sign<0?.18:.16
    tube([x,yTop,end],[x,yTop,end+reach])
    tube([x,yTop,end+reach],[x+sign*.128,yTop,end+reach],.021)
    if(sign<0){
     tube([x-.106,yTop,end+reach],[x-.084,yTop,end+reach],.044)
     tube([x,yTop,end+.055],[x,yTop-.105,end+.055],.014)
     tube([x,yTop-.105,end+.055],[x-.12,yTop-.105,end+.055],.014)
     tube([x-.11,yTop-.105,end+.055],[x-.087,yTop-.105,end+.055],.038)
    }else{
     b(x+sign*.13,yTop,end+reach,.083,.087,.096,steel)
     b(x+sign*.16,landing+.81,end+reach-.032,.16,1.62,.132,stone)
    }
    if(sign>0){
     tube([x,landing+.9,31],[x+.18,landing+.9,31],.021)
     tube([x+.077,landing+.9,31],[x+.104,landing+.9,31],.046)
    }
    if(sign<0){
     tube([x,landing+.9,31],[x,landing+.9,29.12])
     for(const dz of [29.24,30.72]){
      tube([x,landing+.9,dz],[x,landing+.79,dz],.015)
      tube([x,landing+.79,dz],[x-.15,landing+.79,dz],.015)
     }
     b(-58.90,landing+1.36,30.05,.44,2.72,1.92,tile)
     b(-58.668,landing+1.19,30.67,.045,.118,.214,0x99846b)
     for(const d of [30.62,30.72])b(-58.641,landing+1.19,d,.012,.052,.052,0x453930)
    }
    for(const dz of [.13,.85,1.06]){
     const h=landing+.9+dz*thresholdRise/run
     tube([x,h,31+dz],[x,h-.106,31+dz],.015)
     tube([x,h-.106,31+dz],[x+sign*.119,h-.106,31+dz],.015)
     tube([x+sign*.064,h-.106,31+dz],[x+sign*.112,h-.106,31+dz],.04)
    }
   }
   for(const level of [low,landing]){
    const shortCount=level===low?lowerCount:upperCount
    const cx=level===low?treadCenter:-57.4,width=level===low?treadWidth:3.2
    for(let i=0;i<shortCount;i++){
     const y=level+(i+1)*thresholdRise,d=(level===low?lowerStart:31)+run*(i+.5)
     const trim=level===landing&&i===0?.02:0
     slab(cx,y,d+trim/2,width,run-trim,level===low?stone:basementStone)
     if(level===low)b(cx,low-.21+i*thresholdRise/2,d,width,.42+i*thresholdRise,run,stone)
     b(cx,y+.002,d-.11,width-.04,.005,level===low?.014:.032,level===low?0x807a6c:0x867e71)
    }
    if(level===landing)for(const x of [upperGrip,-56.27])incline(x,level+thresholdRise*shortCount/2+.9,31+shortCount*run/2,shortCount*run,shortCount*thresholdRise,true,metal)
   }
  }else{
   slab(-57.4,top,35.02+shift/2,3.2,1+shift,0x65666a)
   slab(-57.4,base,(36.43+z-2)/2,3.2,z-2-36.43,stone)
   b(-57.4,base-.125,35.475,3.2,.17,1.91,stone)
   b(-57.4,base-.02,35.475,3.2,.04,1.91,0x65666a)
   slab(-57.4,top,z,3.2,4,0x65666a)
  }
  // Outer enclosure and turn. Keep the inner corners clear of the return.
  const split=court?0:crossCount*rise/2
  if(court)slab((turn-64.2)/2,mid,z,turn+64.2,4,basementStone)
  else{
   // 100416 72–74 s. One stair section, with horizontal nosings
   // above and a continuous folded soffit below. Local X in the
   // profile points south; extrusion runs west towards the grille.
   const cx=(turn-63.87)/2,width=turn+63.87
   const high=mid+split,lowTurn=mid-split,skin=.21
   const south=z+2,north=z-2,first=z-crossSpan
   const bottom=lowTurn-skin,shoulder=high-skin
   const faces=new MeshStandardMaterial({color:stone,roughness:.9})
   const plaster=new MeshStandardMaterial({color:0xf1eee7,roughness:.96})
   function section(name,outline,east,depth,finish){
    const path=new Shape(outline.map(([d,h])=>new Vector2(d,h)))
    const geo=new ExtrudeGeometry(path,{depth,bevelEnabled:false})
    geo.rotateY(-Math.PI/2)
    const mesh=new Mesh(geo,finish)
    mesh.name=name
    mesh.position.x=east
    scene.add(mesh)
   }
   // 100416 72.8–73.2. The twin tubes sit below the edge beam
   // and ahead of the top row of the lower transom.
   const beamZ=south-.29
   step(cx,bottom-.028,beamZ,width,.056,.36,stone)
   step(cx,bottom-.098,beamZ,1.2,.084,.19,steel)
   for(const offset of [-.047,.047])
    step(cx,bottom-.159,beamZ+offset,1.14,.039,.034,0xfff7db)
   const start=first-run,end=z+crossSpan
   // Follow each step on top. A full rise before the first nose
   // keeps the sloping underside below the next tread at every riser.
   const outline=[[north,shoulder],[start,shoulder],[end,bottom],[south,bottom],
    [south,lowTurn-.08]]
   for(let i=crossCount;i>0;i--){
    const d=first+(i-1)*run,h=high-i*rise
    outline.push([d,h-.08],[d,h+rise-.08])
   }
   outline.push([north,high-.08])
   section('west-cross-soffit',outline,turn,width,plaster)
   for(const leg of [-1,1]){
    const center=z-leg*(1+crossSpan/2)
    stoneStep(cx,mid+leg*split,center,width,2-crossSpan)
    step(cx,mid+leg*split-.011,z-leg*(crossSpan+.011),width,.022,.022,0xb5b0a5)
   }
   for(let i=1;i<crossCount;i++){
    const y=high-i*rise,d=first+(i-.5)*run
    stoneStep(cx,y,d,width,run)
    for(const off of [.098,.112])step(cx,y+.0015,d+off,width,.003,.006,0x716e68)
   }
   // 170957 20.65–23.6. The pale triangular return terminates at
   // the partition with the white sign. Keep the drop outside the lower run.
   const jamb=north+.22,nose=first+.01
   section('west-cross-return',[[jamb,bottom],[nose,bottom],[jamb,high-.06]],turn+.135,.135,plaster)
   section('west-cross-fascia',[[jamb,high-.06],[nose,bottom],[end,bottom],
    [end,lowTurn-.02],[first,high-.025],[jamb,high-.025]],turn+.135,.135,faces)
   // Close the inner edge where the two flights meet the cross steps.
   // The closure belongs inside the divider. Extending it across
   // the short treads hides the handrail and the first nosing.
   step(turn+.045,mid+.22,z,.09,2*split+.64,.272,stone)
  }
  if(court)b(-61.6,7.21,z0,5.2,7.02,.16,wall)
  else{
   // 121318 frames 134–145: perforated right cheek above a solid base.
   // Continue the approach along the well, on both levels.
   // 121318 126–137: the grille turns the corner onto the approach.
   const bays=3,grilleStart=z0-.12-bays*.28
   const bayMid=(bayStart+bayEnd)/2,bayLength=bayEnd-bayStart
   b(bayFace+.014,top+.043,bayMid,.028,.086,bayLength,0x57544f)
   slab((bayFace-64.2)/2,top,bayMid,-64.2-bayFace,bayLength,0x65666a)
   b((bayFace-64.2)/2,top+1.61,bayEnd,-64.2-bayFace,3.22,.14,stone)
   for(let j=0;j<=bays;j++)b(-58.99,top+1.61,grilleStart+.28*j,.14,3.22,.092,stone)
   for(let j=0;j<=11;j++)b(-58.99,top+.04+.28*j,grilleStart+.14*bays,.14,.092,.28*bays,stone)
   b(-58.99,top+1.61,z0-.06,.18,3.22,.16,stone)
   slab(-59.55,base,35.52+shift/2,1.1,shift,stone)
   b(-63.08,5.25,z0,2.24,3.1,.16,wall)
   // The lower return and its guard are built with the 2F landing
   // in dec18-route. End the old partition before the opening.
   b(-60.1,base+1.55,35.08,.14,3.1,1.2,wall)
   // 121318 138–143. Dark reveals and a thin light front face
   // preserve the depth of each opening even at grazing angles.
   for(const [depth,d,color] of [[.148,z0-.006,0x66635d],[.012,z0+.074,0xd2d1ca]]){
    for(let j=0;j<=18;j++)b(-64.12+j*.28,8.76,d,.092,3.92,depth,color)
    for(let j=0;j<=14;j++)b(-61.6,6.8+j*.28,d,5.2,.092,depth,color)
   }
   b(-59.09,8.76,z0,.2,3.92,.23,stone)
  }
  if(court){
   // 140832 frames 49–60: a second run below the return flight.
   const bottom=low-n*rise
   b(-61.6,(low+base)/2,z0,5.2,base-low,.16,wall)
   b(-64.1,(low+base)/2,z+1,.2,base-low,2,wall)
   for(let j=0;j<n;j++){
    const x=edge-(j+.5)*pitch
    b(x,low+j*rise/2,z+.05,pitch,(j+1)*rise,.1,stone)
   }
   // Continuous underside of the return flight, above the down run.
   const soffit=new Mesh(new BoxGeometry(Math.hypot(n*pitch,n*rise),.16,1.99),new MeshStandardMaterial({color:tile}))
   soffit.rotation.z=Math.atan2(rise,pitch)
   soffit.position.set((turn+edge)/2,(mid+landing)/2-.32,z-1)
   scene.add(soffit)
   // Smooth inner fascia seen below the return spindles from the gallery.
   // Join the tread ends to the soffit without covering the nosings.
   const fascia=new Mesh(new BoxGeometry(Math.hypot(n*pitch,n*rise),.425,.036),soffit.material)
   fascia.rotation.z=soffit.rotation.z
   fascia.position.set((turn+edge)/2,(mid+landing)/2-.153,z-.012)
   scene.add(fascia)
   slab((turn-64.2)/2,bottom,z-1,turn+64.2,2)
   // 140832 51–59. The lower opening is visible, the route beyond is not.
   for(const [dz,width] of [[-1.94,.12],[-.36,.72]])
    b(-64.1,(bottom+base)/2,z+dz,.2,base-bottom,width,wall)
   slab(-64.47,bottom,z-1.3,.94,1.16,stone)
   for(const dz of [-1.88,-.72]){
    b(-64.5,(bottom+base)/2,z+dz,.92,base-bottom,.091,tile)
    b(-64.5,bottom+1.52,z+dz+(dz< -1?.05:-.05),.91,.116,.016,0xaf8061)
   }
   b(-64.93,(bottom+base)/2,z-1.3,.1,base-bottom,1.16,0xd5cdbb)
   b(-64.87,bottom+1.52,z-1.3,.02,.116,1.12,0xaf8061)
   b(-64.45,base-.05,z-1.3,.91,.1,1.16,tile)
   // 140832 53–58. Recess under the middle landing, with a deep
   // lintel, tiled returns and a lit strip behind the front edge.
   b(-63.957,(mid+base)/2,z-1,.12,mid-base,1.97,0xc8c7c3)
   b(-63.957,base+.016,z-1.3,.122,.032,1.16,0x928f87)
   const lamp=new Mesh(new BoxGeometry(.115,.045,.88),new MeshBasicMaterial({color:0xfff6c1}))
   lamp.position.set(-64.27,base-.131,z-1.3)
   scene.add(lamp)
   b(-64.36,bottom+.035,z-1.3,1,.07,1.07,0x66635d)
   for(let j=1;j<12;j++){
    const y=bottom+j*.203
    if(Math.abs(y-bottom-1.52)<.065)continue
    b(-64.816,y,z-1.3,.01,.007,1.06,0xb4aca0)
    for(const d of [-1.83,-.77])b(-64.45,y,z+d,.86,.007,.01,0xb4aca0)
   }
   for(let j=-2;j<=2;j++)b(-64.816,bottom+1.21,z-1.3+j*.204,.01,2.31,.007,0xb4aca0)
   // Stone skirt follows both pitches and meets the horizontal landing.
   for(const direction of [-1,1]){
    const skirt=new Mesh(new BoxGeometry(Math.hypot(n*pitch,n*rise),.39,.053),new MeshStandardMaterial({color:0x88847b}))
    skirt.position.set((turn+edge)/2,low+direction*n*rise/2+.068,z+direction*1.958)
    skirt.rotation.z=-direction*Math.atan2(rise,pitch)
    scene.add(skirt)
   }
   b(-63.36,bottom+.078,27.035,1.28,.156,.094,0x88847b)
   b(-59.2,low+.079,30.927,.76,.158,.06,0x88847b)
   for(const d of [27.013,30.917]){
    b(edge-.12,low+1.36,d,.102,.125,.027,0x948978)
    b(edge-.12,low+1.36,d+(d<29?.017:-.017),.04,.067,.016,0xf6f2e4)
   }
   b(-63.94,bottom+1.78,z-.46,.06,.33,.26,0x952c2a)
   b(-63.902,bottom+1.78,z-.46,.02,.2,.072,tile)
   b(-63.945,bottom+.9,z-.45,.07,.15,.09,steel)
   // Skirting follows the landing only. The wall rail carries on down.
   b(-57.83-courtApron/2,low+.08,27.005,2.32+courtApron,.16,.046,0x77746e)
   tube([edge,low+.88,27.14],[-58.55,low+.88,27.14])
   b(edge+courtApron/2,low+1.62,31.015,courtApron,3.24,.16,tile)
   b(edge+courtApron/2,landing+1.43,31.015,courtApron,2.86,.16,tile)
   for(const h of [low,landing])tube([edge,h+.88,30.86],[-58.84,h+.88,30.86])
   for(const v of [27.14,30.86]){
    tube([edge+.15,low+.88,v],[edge+.15,low+.78,v])
    tube([edge+.15,low+.78,v],[edge+.15,low+.78,v<29?27:31])
   }
   for(const dx of [.22,.86,1.58,2.36,2.98]){
    const y=low+.88-dx*rise/pitch
    tube([edge-dx,y,27.14],[edge-dx,y-.095,27.14],.014)
    tube([edge-dx,y-.095,27.14],[edge-dx,y-.095,26.99],.014)
    tube([edge-dx,y-.095,27.014],[edge-dx,y-.095,26.99],.045)
   }
   for(const x of [-58.61,-58.99]){
    tube([x,low+.88,27.14],[x,low+.79,27.14],.014)
    tube([x,low+.79,27.14],[x,low+.79,26.99],.014)
    tube([x,low+.79,27.014],[x,low+.79,26.99],.045)
   }
   b(-61.6,(bottom+low)/2,26.85,5.2,low-bottom,.28,wall)
   b(-61.6,(bottom+low)/2,z-.055,5.2,low-bottom,.11,stone)
   for(let j=0;j<n;j++){
    const x=edge-(j+.5)*pitch,h=westY(1,x,z-1)
    slab(x,h,z-1,pitch,2)
    b(x+pitch/2-.0325,h+.003,z-1,.034,.006,1.96,grey)
    spindle(x,h,z-.058,low+.88-(j+.5)*rise)
   }
   for(const d of [.058,1.86]){
    incline((edge+turn)/2,(low+bottom)/2+.88,z-d,n*pitch,n*rise,false,d<1?railMat:metal)
    b((turn-63.91)/2,bottom+.88,z-d,turn+63.91,.061,.06,steel)
   }
   // The rounded end projects past the sloping rail in frames 55–59.
   const tail=.105
   for(const side of [-1,1])b(edge+tail/2,low+.88,z+side*.058,tail,.078,.082,0x683e2d)
   handrailTurn(edge+tail,low+.88,z,false)
   handrailTurn(turn,mid+.88,z,true)
   b(-63.91,bottom+.88,z-.35,.06,.06,.61,steel)
   // Break the rear wall and its handrail at the tiled threshold.
   for(const [d,w] of [[27.39,.78],[29.97,2.06]]){
    b(-64.1,7.21,d,.2,7.02,w,wall)
    tube([-63.91,mid+.88,Math.max(27.14,d-w/2+.027)],[-63.91,mid+.88,Math.min(30.86,d+w/2-.027)])
    b(-63.985,mid+.087,d,.04,.174,w,stone)
   }
   b(-64.1,(mid+base)/2,28.36,.2,mid-base,1.16,wall)
   b(-64.1,8.96,28.36,.2,3.52,1.16,wall)
   b(-64.69,mid+.036,28.36,1.38,.072,1.16,stone)
   b(-64.08,mid+.051,28.36,.16,.102,1.16,tile)
   b(-65.32,mid+1.18,28.36,.1,2.36,1.16,0xd4c2ac)
   for(const d of [27.81,28.91]){
    b(-64.67,mid+1.18,d,1.32,2.36,.06,0xe5cfb7)
    for(let i=1;i<11;i++)b(-64.67,mid+i*.21,d+(d<28?.034:-.034),1.3,.005,.01,0xc2b4a5)
   }
   // 140832 72–79. Return the two open ends into the wall, and
   // carry the skirting around both corners of the half landing.
   for(const d of [27.753,28.967]){
    tube([-63.91,mid+.88,d],[-64,mid+.88,d])
    tube([-64,mid+.88,d],[-63.975,mid+.88,d],.045)
   }
   for(const side of [-1,1]){
    const d=z+side*1.86
    b((turn-64)/2,mid+.087,z+side*1.962,turn+64,.174,.056,0x88847b)
    for(const x of [-63.68,turn-.19]){
     tube([x,mid+.88,d],[x,mid+.78,d],.014)
     tube([x,mid+.78,d],[x,mid+.78,d+side*.125],.014)
     tube([x,mid+.78,d+side*.125],[x,mid+.78,d+side*.042],.042)
    }
   }
   // A sheared profile gives vertical ends flush with both landings.
   const rake=new BoxGeometry(edge-turn,.34,.058)
   const pos=rake.attributes.position
   for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+pos.getX(i)*rise/pitch)
   rake.computeVertexNormals()
   const returnSkirt=new Mesh(rake,new MeshStandardMaterial({color:0x77746e}))
   returnSkirt.position.set((turn+edge)/2,(mid+landing)/2+.004,27.035)
   scene.add(returnSkirt)
   b(edge+.8,landing+.087,27.035,1.6,.174,.058,0x77746e)
   b(edge+.0135,landing-.105,28,.027,.21,2,basementRiser)
   b(edge+.0135,landing-.105,30,.027,.21,2,basementStone)
   b(-63.998,mid+.056,28.36,.04,.112,1.15,0x77746e)
   b(-64.061,mid+.109,28.36,.154,.014,1.15,0xe8e1d2)
   // 140832 74–79. Separate handrail ends on each side of the raised sill.
   for(const d of [27.17,27.64,29.10,29.89,30.69]){
    tube([-63.91,mid+.88,d],[-63.91,mid+.79,d],.014)
    tube([-63.91,mid+.79,d],[-64,mid+.79,d],.014)
    tube([-64,mid+.79,d],[-63.977,mid+.79,d],.048)
   }
   for(const d of [27.81,28.91])for(let j=1;j<5;j++)
    b(-64.05-j*.26,mid+1.18,d+(d<28?.034:-.034),.005,2.36,.01,0xc2b4a5)
   b(-65.246,mid+1.18,28.36,.048,2.36,1.08,0xdbc3ac)
   for(let j=1;j<11;j++)b(-65.216,mid+j*.21,28.36,.016,.008,1.08,stone)
   for(let j=-1;j<=1;j++)b(-65.216,mid+1.18,28.36+j*.27,.016,2.36,.008,stone)
   b(-63.987,mid+1.395,29.14,.023,.24,.14,0xebe9dc)
   b(-63.976,mid+1.218,29.14,.03,.083,.114,0xc7c3ba)
   for(const [i,glyph] of ['abgcd','abged'].entries()){
    const y=mid+1.45-i*.11
    for(const [key,h,v] of [['a',0,1],['b',1,.5],['g',0,0],['c',1,-.5],['d',0,-1],['e',-1,-.5]])
     if(glyph.includes(key))b(-63.97,y+v*.046,29.175-h*.026,.012,h?.05:.01,h?.01:.06,0x353746)
    for(const v of [0,1])b(-63.97,y+v*.046,29.094,.012,.01,.049,0x353746)
    b(-63.97,y,29.117,.012,.1,.01,0x353746)
   }
   b(-61.45,6.84,26.85,5.5,7.7,.28,wall)
   b(-57.25,8.49,26.85,2.9,4.43,.28,wall)

   const cylinder=new Mesh(new CylinderGeometry(.087,.096,.676,16),new MeshStandardMaterial({color:0xb42321}))
   cylinder.position.set(-63.78,mid+.341,30.66)
   scene.add(cylinder)
   b(-63.78,mid+.719,30.66,.076,.096,.075,0x423936)
   b(-63.78,mid+.78,30.66,.061,.044,.213,0x363336)
   b(-63.887,mid+.803,30.91,.206,.111,.018,0x94433d)
   b(-63.887,mid+.803,30.895,.159,.052,.014,0xe1d4be)
   tube([-63.706,mid+.696,30.66],[-63.706,mid+.69,30.76],.017)
   tube([-63.706,mid+.69,30.76],[-63.706,mid+.11,30.76],.017)
   b(-63.68,mid+.369,30.66,.019,.22,.103,0xe7e0cc)
  }else{
   // 121318 157–179: the two low signs face the returning flight.
   // Leave the south end recessed, without inferring a through route.
   const wallEnd=recessZ-.08
   // One partition from the equipment end to the corridor. Its
   // first 18 cm belong to the transverse wall beside the door.
   const front=wallStart+.18,wallZ=(front+wallEnd)/2
   b(returnFace+.08,base+1.735,wallZ,.16,3.47,wallEnd-front,stone)
   // 100416 98.16 s: light centre is 1.35 courses above the landing.
   // 121318 160–162: share the joint height across the short return.
   const course=.59,lightY=base+course*1.35
   for(let j=1;j<=5;j++)b(returnFace-.004,base+j*course,(wallStart+wallEnd)/2,.01,.009,wallEnd-wallStart,0x79766e)
   // 121318 160–162 and 173,176. Interim distances from the doorway;
   // the lower flight and its ramp must not rescale the fixtures.
   const lightWidth=.39,arrowZ=front+3.14
   for(const d of [front+1.10,arrowZ]){
    b(-57.31,lightY,d,.06,.16,lightWidth+.036,0x55574e)
    const panel=new Mesh(new BoxGeometry(.016,.132,lightWidth),new MeshBasicMaterial({color:0xedfff2}))
    panel.position.set(-57.348,lightY,d)
    scene.add(panel)
    if(d===arrowZ){
     b(-57.363,lightY,d-.05,.014,.02,.15,0x379673)
     for(const sign of [-1,1])for(let j=0;j<4;j++)
      b(-57.363,lightY+sign*j*.011,d-.12+j*.012,.014,.015,.018,0x379673)
    }else for(let j=0;j<4;j++)
     b(-57.363,lightY,d+(j-1.5)*lightWidth/4,.014,.064,.044,0x527366)
   }
   // 121318 155–161. The pan handle disappears behind the return.
   // Keep the unseen back closed. The narrow pier stands beside the grille.
   b(-56.46,base+1.735,wallEnd-.54,1.32,3.47,.16,stone)
   for(let j=1;j<=5;j++)b(-57.201,base+j*course,recessZ+.004,.158,.009,.008,0x79766e)
   b(-56.08,base+1.735,z+1.83+pocketDepth,.32,3.47,.37,stone)
   b(-56.08,base+.043,z+1.83+pocketDepth,.344,.086,.392,0x898579)
   b(-55.812,base+1.735,recessZ+.335,.02,3.47,1.47,0x39332f)
   for(let j=0;j<8;j++)b(-55.89,base+1.735,recessZ-.4+j*.21,.094,3.47,.074,0x817d74)
   for(let j=0;j<17;j++)b(-55.89,base+.04+j*.21,recessZ+.335,.094,.074,1.47,0x817d74)
   // 170957 00:12 and 100416 01:43. The solid end panel leaves
   // only a narrow vertical band of perforations next to the door.
   // Queue the end assembly with the stair treads. The street arcade
   // subtraction would otherwise slice the jamb and uncover the grille.
   const solidX=(screenRight+jambFace)/2,solidWidth=screenRight-jambFace
   step(solidX,base+1.72,z+2.005+pocketDepth,solidWidth,3.44,.18,stone)
   for(let j=1;j<=4;j++)step(solidX,base+j*.63,z+1.91+pocketDepth,solidWidth,.012,.012,0x77736d)
   // 100416 103.8. Header spans the narrow panel and meets the stair jamb.
   step((jambFace+screenLeft)/2,base+3.19,z+1.835+pocketDepth,screenLeft-jambFace,.56,.34,stone)
   // 99.0–99.4 and 103.8 s. Separate forward beam and two conduits
   // following the top of the wall. The small box has a blue lower tab.
   const faceZ=z+1.88
   step((jambFace+returnFace)/2,base+3.15,faceZ,returnFace-jambFace,.56,.28,stone)
   for(const h of [2.63,2.68])tube([returnFace-.044,base+h,front],[returnFace-.044,base+h,wallEnd],.017)
   for(let i=0;i<8;i++)step(returnFace-.039,base+2.655,front+.25+i*1.1,.078,.12,.024,steel)
   const unitZ=wallEnd-1.20
   step(returnFace-.037,base+3*course+.12,unitZ,.074,.205,.16,0x706e67)
   step(returnFace-.08,base+3*course+.13,unitZ,.03,.18,.146,0xd3cfc1)
   step(returnFace-.098,base+3*course+.07,unitZ,.009,.034,.096,0x426786)
   // Horizontal joint in the terrazzo, continuous up the return.
   step(-58.09,base+.001,arrowZ,1.62,.002,.008,0x766f64)
   // Solid jamb at the end of the perforated wall. Switch faces the stair.
   step(-59.02,base+1.735,z+1.88,.34,3.47,.32,stone)
   step(-59.202,base+1.13,z+1.88,.025,.105,.151,0xbfb8a6)
   for(const d of [-.033,.033])step(-59.222,base+1.13,z+1.88+d,.016,.065,.038,0x6c6964)
   // The red profile and neighbouring strands are interpreted as a
   // long-handled dustpan and mop. Positions are estimates.
   const red=0xe63138,panZ=recessZ+.032
   b(panX,base+.024,panZ,.31,.036,.36,red)
   b(panX,base+.09,panZ-.15,.31,.135,.022,red)
   for(const d of [-.144,.144])b(panX+d,base+.062,panZ,.022,.08,.31,red)
   b(panX,base+.51,panZ-.135,.037,.91,.035,red)
   b(panX,base+.132,panZ-.122,.066,.178,.047,red)
   b(panX,base+.018,panZ+.176,.313,.012,.021,0x8a3536)
   for(const sign of [-1,1]){
    tube([panX+sign*.13,base+.12,panZ-.13],[panX,base+.255,panZ-.135],.012)
   }
   b(panX,base+.971,panZ-.135,.146,.033,.039,red)
   tube([panX+.35,base+.108,panZ+.19],[panX+.51,base+1.31,panZ-.18],.017)
   tube([panX+.49,base+1.16,panZ-.134],[panX+.51,base+1.31,panZ-.18],.022)
   b(panX+.35,base+.089,panZ+.19,.29,.062,.075,0x686278)
   for(let j=0;j<11;j++)b(panX+.21+j*.028,base+.037,panZ+.19+Math.sin(j)*.035,.025,.065,.128+(j%3)*.039,0x837b8b)
   // 100416 99.55–101.95. The stair and the platform guard are
   // separated by the well. Build each inclined face from one pitch
   // line with vertical cuts at both ends, including the soffit.
   const sideStone=new MeshStandardMaterial({color:0x827e74})
   const soffitFinish=new MeshStandardMaterial({color:0xf0eee6,roughness:.92})
   const railSteel=new MeshStandardMaterial({color:0x555452,metalness:.45,roughness:.27})
   for(const leg of [-1,1]){
    const length=n*run,dy=leg*n*rise,origin=mid+leg*split
    const axis=z+leg*side*.068,line=z+leg*side
    const slope=new Matrix4().makeShear(dy/length,0,0,0,0,0)
    function pitched(y,thickness,width,material,center=axis){
     const shape=new BoxGeometry(length,thickness,width).applyMatrix4(slope)
     const part=new Mesh(shape,material)
     part.position.set((turn+edge)/2,origin+dy/2+y,center)
     scene.add(part)
    }
    // Replace stacked deep boxes with a single stepped return. Its
    // underside meets the low landing and ends under the final riser.
    const bottom=leg>0?-.21:-.405
    if(leg>0){
     const section=new Shape()
     section.moveTo(turn,origin+bottom)
     // A short flat at the foot leaves enough depth under the back of
     // each tread. The nose at the upper landing is the final riser.
     section.lineTo(turn+run,origin+bottom)
     section.lineTo(edge,landing-rise+bottom)
     for(let i=n-1;i>=0;i--){
      const h=origin+i*rise-.08
      section.lineTo(turn+(i+1)*run,h)
      section.lineTo(turn+i*run,h)
     }
     section.closePath()
     const flight=new Mesh(new ExtrudeGeometry(section,{depth:2,bevelEnabled:false}),soffitFinish)
     flight.position.z=line-1
     flight.name='west-upper-soffit'
     scene.add(flight)
     // The cheek follows the underside of the straight part only.
     const sidePanel=new Shape()
     sidePanel.moveTo(turn,origin+bottom)
     sidePanel.lineTo(turn+run,origin+bottom)
     sidePanel.lineTo(edge,landing-rise+bottom)
     sidePanel.lineTo(edge,landing+.1)
     sidePanel.lineTo(turn,origin+.1)
     sidePanel.closePath()
     const cheek=new Mesh(new ExtrudeGeometry(sidePanel,{depth:.045,bevelEnabled:false}),sideStone)
     cheek.position.z=line-1.0225
     cheek.name='west-upper-cheek'
     scene.add(cheek)
    }else pitched(bottom+.115,.23,1.99,sideStone,line)
    const cap=.46
    pitched((cap+bottom)/2,cap-bottom,.144,sideStone)
    pitched(cap+.012,.024,.147,new MeshStandardMaterial({color:0x99958a}))
    for(const height of [.56,.74,.92])pitched(height,height===.92?.042:.024,.045,railSteel)
    for(const fraction of [0,1/3,2/3,1]){
     const x=turn+length*fraction,h=origin+dy*fraction
     // The arcade subtraction reaches the first posts of this flight.
     step(x,h+.70,axis,.038,.44,.038,0x555452)
     step(x,h+.493,axis,.074,.022,.074,steel)
    }
   }
   // 121318 135: the soffit rises behind the cabinet. The upper
   // destination is not visible, so this section is visual only.
   const upperRise=n*rise
   const topSlope=new Matrix4().makeShear(-rise/run,0,0,0,0,0)
   const rake=new Mesh(new BoxGeometry(n*run,.32,1.99).applyMatrix4(topSlope),
    new MeshStandardMaterial({color:stone}))
   rake.position.set((edge+turn)/2,landing+upperRise/2-.185,z+1)
   scene.add(rake)
   slab((turn-64.2)/2,landing+upperRise,z,turn+64.2,4,stone)
   for(let j=0;j<n;j++){
    const x=edge-(j+.5)*run,y=landing+j*rise
    b(x,y+.055,z+1,run,.226,1.99,stone)
    b(x,y+rise+.002,z+1,.26,.004,1.91,basementStone)
   }
   for(const dh of [.64,.78,.92]){
    const rail=new Mesh(new BoxGeometry(n*run,.035,.045).applyMatrix4(topSlope),metal)
    rail.position.set((turn+edge)/2,landing+upperRise/2+dh,z+.068)
    scene.add(rail)
   }
   for(let j=0;j<=3;j++)b(edge-n*run*j/3,landing+upperRise*j/3+.46,z+.068,.043,.92,.043,steel)
   screen(-64.09,z,4,true)
   screen(-60,39.6+shift,8.2,false)
   // 162848 01:13.5. A concrete jamb returns from the tall perforated
   // stair screen to the recessed gallery. Leave the balcony open.
   const face=39.6+shift,back=face-1.20
   b(-55.635,7.2,(face+back)/2,.39,7,face-back+.12,stone)
   b(-55.635,5.55,face+pocketDepth/2,.39,3.7,pocketDepth,stone)
   // Frame 151 shows eight clear rows from the lower turn to the beam.
   // Centre the header on the fourteenth horizontal web.
   b((-64.1+jambFace)/2,3.88,face+.04,jambFace+64.1,.36,.20,stone)
   b((-64.1+jambFace)/2,base+14*.279,face+.04,jambFace+64.1,.36,.20,stone)
   b(-60,10.49,face+.04,8.2,.36,.20,stone)
   // 100416 99.55–101.95 and 121318 155. The run of openings
   // above the wall rail continues without a second post on 2F.
   b(-64.02,7.2,face+.04,.28,7,.20,stone)
   b(-59.94,8.945,face+.04,.28,3.51,.20,stone)
   // 121318 125–137: narrow lit strip, equipment beside the turn.
   // 121318 120–135. Carry the lower landing face up to the
   // third floor. Keep the extinguisher reveal at the approach.
   const end=z+1.99,start=36.04+approachShift
   b(returnFace+.07,top+1.65,(start+end)/2,.14,3.3,end-start,stone)
   b(-57.36,top+1.61,35.94+approachShift,.4,3.22,.2,stone)
   b(-57.29,top+1.61,35.8+approachShift,.26,3.22,.1,stone)
   for(let j=1;j<6;j++)b(returnFace-.003,top+j*.59,(start+end)/2,.009,.009,end-start,0x696355)
   for(const d of [36.55+approachShift,37.47+approachShift]){
    b(returnFace-.02,top+.99,d,.039,.17,.32,0xddd9c8)
    for(const dz of [-.075,0,.075])b(returnFace-.044,top+.99,d+dz,.012,.081,.041,0x565453)
   }
   b(returnFace-.01,top+.043,(start+end)/2,.02,.086,end-start,0x57544f)
   b((-59.11+jambFace)/2,top+1.65,39.42+shift,jambFace+59.11,3.3,.19,stone)
   // 121318 125–138: face the approach, leaving the first tread clear.
   const cabinetZ=z+.17
   b(-58.73,top+.75,cabinetZ,.52,1.42,.4,0x858884)
   b(-58.73,top+.75,cabinetZ-.211,.49,1.39,.021,0x777976)
   b(-58.73,top+1.27,cabinetZ-.226,.23,.28,.01,tile)
   for(const dx of [-.075,.075])for(let i=0;i<6;i++)
    b(-58.73+dx,top+.19+i*.026,cabinetZ-.226,.095,.014,.01,0x373a38)
   for(const dx of [-.19,.19])for(const dz of [-.15,.15])
    b(-58.73+dx,top+.035,cabinetZ+dz,.062,.07,.06,0x323333)
   // Solid cheek projects past the sloping divider at the head.
   b(-58.87,top+.268,z,.26,.536,.164,stone)
   b(-58.87,top+.548,z,.26,.024,.165,0xb3afa6)
   b(-58.944,top+1.61,z-2,.224,3.22,.22,stone)
   tube([-59,top+.88,z-1.86],[-58.79,top+.88,z-1.86])
   tube([-58.79,top+.88,z-1.86],[-58.79,top+.88,z-1.96])
   tube([-58.79,top+.88,z-1.96],[-58.86,top+.88,z-1.96])
   // Slender cleaning tools against the closed part of the screen.
   for(const x of [-58.70,-58.49]){
    tube([x,top+.14,face+pocketDepth-.36],[x+.09,top+1.51,face+pocketDepth-.17],.018)
    b(x,top+.085,face+pocketDepth-.36,.18,.14,.08,0x463e3a)
   }
   b(-58.57,top+.32,39.15+shift+pocketDepth,.19,.64,.19,0xb32921)
   b(-58.57,top+.69,39.15+shift+pocketDepth,.16,.1,.08,0x323333)
  }
  for(const leg of [-1,1]){
   const line=z+leg*side,dy=leg*n*rise,origin=mid+leg*split
   for(let j=0;j<n;j++){
    const x=edge-(j+.5)*pitch,h=westY(leg===1?2:1,x,line)
    // The lower flight steps rise above the pitch line. Extend the
    // risers down to the inclined plate without changing tread height.
    if(!court&&leg===-1)step(x,h-.194,line,pitch,.388,2,stone)
    else if(!court)stoneStep(x,h,line,pitch,2)
    else slab(x+leg*.0045,h,line,pitch-.009,2,basementStone)
    if(court){
     b(x-leg*(pitch/2-.0045),h-.105,line,.009,.21,2,basementRiser)
     b(x,h+.002,line,pitch-.025,.004,1.92,0xaba79f)
     b(x-leg*(pitch/2-.012),h-.011,line,.023,.021,1.94,0x8e8980)
    }
    if(court)b(x-leg*(pitch/2-.0325),h+.003,line,.034,.006,1.96,0x79766e)
    else{
     // Stone lip and shallow grooves on the downhill edge, 121318 138–142.
     step(x-leg*.133,h-.01,line,.019,.02,1.96,0xb5b0a5)
     for(const d of [.098,.112])step(x-leg*d,h+.0015,line,.006,.003,1.96,0x716e68)
    }
    if(court){
     spindle(x,h,z+leg*side*.058,mid+dy*(1-(j+.5)/n)+.88)
    }
   }
   if(court&&leg===-1){
    for(const j of [0,3,6,9,12]){
     const dx=(j+.5)*pitch,y=low+.88+dx*rise/pitch
     b(edge-dx,y-.095,z+1.914,.035,.038,.14,steel)
     b(edge-dx,y-.046,z+1.86,.036,.12,.035,steel)
    }
   }
   if(!court){
    // Wall rail is fixed through the vertical webs, clear of the openings.
    const outer=z+leg*side*1.86
    const railEnd=leg===1?landing:low
    tube([edge,railEnd+.88,outer],[edge,railEnd+.88,leg===1?z-1.94:z+2.05])
    for(const index of [10,13,16]){
     const x=leg===1?-64.12+index*.28:-64.1+index*8.2/29
     const anchor=leg===1?z-1.94:z+2.05
     const y=origin+dy*(x-turn)/(n*pitch)+.88
     tube([x,y,outer],[x,y-.082,outer],.014)
     tube([x,y-.082,outer],[x,y-.082,anchor],.014)
     tube([x,y-.082,anchor+leg*.03],[x,y-.082,anchor],.04)
    }
   }else incline((edge+turn)/2,mid+dy/2+.88,z+leg*side*.058,n*pitch,dy,false,railMat)
   incline((edge+turn)/2,origin+dy/2+.88,z+leg*side*1.86,n*pitch,dy,false,metal)
   tube([court?-63.91:-63.72,origin+.88,z+leg*side*1.86],[turn,origin+.88,z+leg*side*1.86])
  }
  if(court)for(const x of [turn+.28,turn+1.14,turn+1.98,edge-.39]){
   const y=mid+(x-turn)*rise/pitch+.88
   tube([x,y,27.14],[x,y-.09,27.14],.014)
   tube([x,y-.09,27.14],[x,y-.09,26.99],.014)
   tube([x,y-.09,27.014],[x,y-.09,26.99],.042)
  }
  if(!court){
   const railSpan=crossCount*run/2
   incline(-63.72,mid+.88,z,2*railSpan,-2*split,true,metal)
   for(const sign of [-1,1]){
    const end=z+sign*1.86,web=sign<0?-63.28:-64.1+3*8.2/29
    const y=mid-sign*split+.88
    tube([-63.72,y,end],[-63.72,y,z+sign*railSpan])
    tube([web,y,end],[web,y-.084,end],.014)
    tube([web,y-.084,end],[web,y-.084,z+sign*(sign<0?1.94:2.05)],.014)
   }
   // 121318 156–159. At the turn the lower grip finishes level,
   // then folds toward the descending lane. Keep the higher rail
   // independent, with its own end post on the opposite cheek.
   const grip=0x514540,foot=mid-split,axis=z+.068
   const corner=turn-.205,tip=axis+.188
   step(turn,mid+.17,z,.092,2*split+.56,.23,stone)
   step(turn,mid+split+.92,z-.068,.105,.056,.117,grip)
   step((turn+corner)/2,foot+.92,axis,turn-corner+.075,.057,.08,grip)
   step(corner,foot+.92,(axis+tip)/2,.078,.057,tip-axis+.08,grip)
   step(corner,foot+.231,axis,.12,.462,.135,stone)
   step((turn+corner)/2,foot+.231,axis,turn-corner,.462,.135,stone)
   step((turn+corner)/2,foot+.473,axis,turn-corner+.126,.022,.146,0x99958a)
   step(corner,foot+.688,axis,.056,.42,.058,grip)
   step(corner,foot+.494,axis,.084,.02,.09,steel)
   for(const h of [.56,.74]){
    step(turn,mid+split+h,z-.068,.045,.039,.11,steel)
    step((turn+corner)/2,foot+h,axis,turn-corner,.029,.036,steel)
   }
   for(const d of [-1.2,-.2,.2,1.2]){
    const y=mid+.88-split*Math.max(-1,Math.min(1,d/railSpan))
    tube([-63.72,y,z+d],[-63.72,y-.084,z+d],.014)
    tube([-63.72,y-.084,z+d],[-64.07,y-.084,z+d],.014)
   }
   // 163–170. A second, separate square return at the foot is
   // visible above the platform guard as the camera turns north.
   step(edge-.035,low+.23,z+.092,.18,.46,.22,stone)
   step(edge-.035,low+.479,z+.092,.19,.038,.23,0xb3afa6)
   step(edge,low+.92,z+.112,.076,.055,.166,grip)
   step(edge-.089,low+.92,z+.163,.188,.055,.064,grip)
   step(edge-.158,low+.708,z+.163,.051,.424,.052,grip)
   step(edge-.158,low+.528,z+.163,.084,.024,.084,grip)
   step(edge-.158,low+.481,z+.135,.084,.085,.14,stone)
  }
  for(const [h,sign] of [[low,1],[landing,-1]]){
   if(court){
    if(h===low)continue
    // Upper guard joins the return wall at the 3F landing.
    for(const d of [.058,.29,.52])spindle(edge+d-.058,h,z+.058,h+.88)
    b(edge+.265,h+.88,z+.058,.55,.078,.082,wood)
    continue
   }
   if(h===landing)b(-58.97,h+.285,z+1,.12,.57,2,stone)
   if(h===low)continue
   for(const d of [.06,1,1.94])b(edge+.018,h+.745,z+d,.042,.36,.042,steel)
   for(const y of [.64,.78,.92])b(edge+.018,h+y,z+1,.045,y===.92?.042:.024,2.16,steel)
  }
 }
 const spindles=new InstancedMesh(spindleGeometry,railMat,timberPosts.length)
 timberPosts.forEach((m,i)=>spindles.setMatrixAt(i,m))
 scene.add(spindles)
}

// 140832 102–135. Looking east from the short flight, the glazed
// corner precedes an open sliding door, fire cabinet and a second door.
function westOffice(box,h,parent){
 let offset=0
 const b=(x,y,z,w,t,d,c)=>box(x,h+y,z+offset,w,t,d,c)
 const scene={add(mesh){mesh.position.z+=offset;parent.add(mesh)}}
 const wall=0xbdbab0,frame=0xe5e3d9,glass=0x95adb3,red=0xae2829
 const front=34.43
 // 121318 81–104 and 140832 118–137. Two door crossings,
 // then a shorter rail between the western pier and the stair cheek.
 const first=-53.48,jamb=-49.8
 for(const axis of [first,jamb]){
  b(axis,1.56,31.78,.61,3.12,.62,0x9c9990)
  b(axis,.088,31.78,.67,.176,.68,0x817b72)
  for(const y of [.56,1.28,2,2.72])b(axis,y,31.78,.615,.012,.625,0x726d66)
  b(axis,2.89,33.12+approachShift/2,.45,.43,2.96+approachShift,0xaca79e)
  b(axis,.006,33.2+approachShift/2,.48,.012,2.3+approachShift,0xbdbab0)
 }
 for(const [a,end,n] of [[-55.81,first-.305,2],[first+.305,jamb-.305,3]]){
  const x=(a+end)/2,w=end-a
  b(x,.267,31.79,w,.534,.19,0x9c9990)
  b(x,.54,31.79,w,.037,.224,wall)
  b(x,.066,31.895,w,.12,.022,0x78746d)
  for(const y of [.635,.817,.999,1.181])b(x,y,31.79,w,y>1.1?.055:.032,.046,0x65578b)
  for(let j=0;j<=n;j++)b(a+.04+(w-.08)*j/n,.861,31.79,.044,.67,.047,0x65578b)
 }
 // Single finish between the stair landing and the second door.
 b(-45.77,-.003,34.25,4.74,.006,.22,0x918c85)
 b(-51.97,-.036,33.08,7.66,.072,3.06,0x918c85)
 offset=approachShift
 b(-56,1.6,36.84,.14,3.2,2.12,wall)
 // 140832 108–115. High-level daylight continues around the return.
 b(-57.22,1.61,35.14,.14,3.22,1.43,wall)
 const light=new MeshBasicMaterial({color:0xfffdf0})
 function clerestory(x,z,w){
  b(x,.81,z,w,1.62,.12,wall)
  b(x,2.77,z,w,.86,.12,wall)
  const sky=new Mesh(new BoxGeometry(w,.72,.04),light)
  sky.position.set(x,h+1.98,z+.046)
  scene.add(sky)
  const count=Math.round(w/.19)
  for(let j=0;j<=count;j++)b(x-w/2+w*j/count,1.98,z-.04,.063,.72,.12,wall)
  for(const y of [1.8,1.98,2.16])b(x,y,z-.04,w,.056,.12,wall)
 }
 clerestory(-56.66,35.78,1.26)
 clerestory(-52.07,37.9,7.86)
 for(const x of [-55,-52,-49.4])b(x,2.78,36.6,1.42,.08,.18,0xfffbea)
 b(-55.56,.81,35.31,3.12,.06,.54,0x946e51)
 for(const x of [-57.03,-54.1])b(x,.39,35.31,.08,.78,.5,wall)
 for(let j=0;j<7;j++)b(-54.6+j*.072,1.01,35.23,.068,.34+(j%3)*.045,.21,[0x495763,0xa78970,frame,0x617677][j%4])
 for(const x of [-56.84,-55.54]){
  b(x,1.17,35.36,.49,.36,.08,0x333637)
  b(x,.93,35.36,.07,.2,.06,0x333637)
  b(x,.854,35.36,.27,.03,.18,0x333637)
 }
 // 140832 118. Two framed boards lean against the sill.
 for(const x of [-53.98,-53.72]){
  for(const [w,t,d,c] of [[.224,.434,.032,0x616366],[.192,.402,.04,frame]]){
   const board=new Mesh(new BoxGeometry(w,t,d),new MeshStandardMaterial({color:c}))
   board.position.set(x,h+.212,34.268)
   board.rotation.x=.265
   scene.add(board)
  }
 }
 // Books and storage trays inside the open sash, set back from the track.
 for(const [i,c] of [0x546665,0xc0b6a8,0x643b32,0x3e5255,0x82786c].entries()){
  b(-55.64+i*.084,.95+(i%2)*.03,35.15,.076,.21+(i%2)*.06,.183,c)
 }
 b(-55.38,.887,35.04,.33,.077,.12,0x718278)
 const clearPane=new MeshStandardMaterial({color:0xc9dedf,transparent:true,opacity:.14,roughness:.23,depthWrite:false})
 function windowBand(a,end,count){
  const w=end-a,x=(end+a)/2
  b(x,.47,front,w,.94,.16,wall)
  for(const y of [.09,.51])b(x,y,front-.082,w,.009,.01,0x726f68)
  for(let i=0;i<count;i++){
   const u=a+w*(i+.5)/count
   b(u,2.37,front,w/count,.38,.06,glass)
   if(count===8&&(i===3||i===6))continue
   // 140832 105–118. Clear upper glazing above the privacy band.
   const clear=new Mesh(new BoxGeometry(w/count-.05,.81,.012),clearPane)
   clear.position.set(u,h+1.775,front)
   scene.add(clear)
   b(u,1.155,front,w/count,.43,.06,0xc2d1cd)
   b(u,.999,front-.035,w/count,.072,.015,0xacbcbb)
  }
  b(x,2.88,front,w,.64,.16,wall)
  for(let j=0;j<=count;j++)b(a+w*j/count,1.75,front-.066,.05,1.62,.08,frame)
  for(const y of [.94,2.18,2.56])b(x,y,front-.07,w,.052,.105,frame)
  b(x,.92,front-.11,w,.052,.18,frame)
  for(const dz of [.09,.153])b(x,.959,front-dz,w,.017,.014,0x969a97)
  if(count===8){
   for(const i of [3,6]){
    const u=a+w*i/count
    b(u+.039,1.56,front-.116,.023,1.19,.025,frame)
    b(u+.055,1.209,front-.14,.026,.163,.025,0x747974)
   }
  }
 }
 b(-57.08,1.61,front,.42,3.22,.18,wall)
 for(const y of [.09,.51,.93,1.35,1.77,2.19,2.61])b(-57.08,y,front-.093,.42,.008,.008,0x726f68)
 // Bright stone strip across the full width of the recess.
 b(-58.09,.008,34.36,1.6,.016,.23,0xc9c2b2)
 b(-58.09,.009,34.245,1.6,.018,.014,0x978b7d)
 windowBand(-56.87,-53.48,8)
 windowBand(-49.43,-48.14,2)
 // 140832 132–139: just beyond the second jamb.
 b(-49.615,1.6,front,.37,3.2,.18,wall)
 b(-49.59,.836,34.326,.32,.143,.032,0xe6e0c3)
 for(let j=0;j<4;j++)b(-49.7+j*.07,.836,34.304,.04,.068,.02,0x55534e)
 const tank=new Mesh(new CylinderGeometry(.087,.097,.505,20),new MeshStandardMaterial({color:red}))
 tank.position.set(-49.39,h+.297,34.2)
 scene.add(tank)
 b(-49.39,.058,34.2,.197,.062,.197,0x353431)
 b(-49.39,.354,34.107,.129,.181,.014,frame)
 b(-49.39,.566,34.2,.064,.113,.071,0x303330)
 b(-49.39,.636,34.2,.175,.032,.058,0x303330)
 for(const [a,end] of [[first,-52.16],[-51.08,jamb]]){
  b((a+end)/2,2.86,front,end-a,.68,.15,wall)
  for(const x of [a,end])b(x,1.26,front,.065,2.52,.15,frame)
  b(a+.23,1.24,front,.42,2.48,.065,glass)
  for(const y of [.04,.93,2.44])b(a+.23,y,front-.05,.45,.07,.06,frame)
  b(a+.44,1.24,front-.04,.051,2.48,.07,frame)
  // 140832 118–124. Recessed sliding doors with low metal tracks.
  for(const dz of [-.064,.04])b((a+end)/2,.009,front+dz,end-a,.018,.019,0x959894)
  for(const u of [a+.035,end-.035]){
   b(u,1.243,front+.074,.036,2.486,.057,0x969993)
   for(const y of [.23,1.17,2.23])b(u,y,front-.084,.036,.061,.021,0x696b67)
  }
  b(a+.393,1.08,front-.085,.032,.263,.038,0x767b77)
  for(const y of [.967,1.193])b(a+.393,y,front-.052,.035,.032,.069,0x767b77)
  b(a+.23,.486,front-.04,.391,.807,.021,0x91b7c3)
  b(a+.23,1.683,front-.039,.39,1.424,.019,0xc4d5d6)
 }
 // Poster on the parked leaf, clear of the open part of the door.
 b(-50.85,1.71,front-.05,.382,.83,.014,0xf4eee4)
 b(-50.85,1.89,front-.061,.304,.386,.009,0xb25350)
 b(-50.85,1.42,front-.061,.302,.078,.009,0xe5ad51)
 b(-51.62,1.61,front,1.08,3.22,.17,wall)
 b(-51.62,1.14,34.22,.75,1.66,.23,0xe4decb)
 function bell(x,y,z,r,side=false){
  const m=new Mesh(new CylinderGeometry(r,r,.056,20),new MeshStandardMaterial({color:red}))
  m.position.set(x,h+y,z)
  if(side)m.rotation.z=-Math.PI/2
  else m.rotation.x=Math.PI/2
  scene.add(m)
 }
 b(-51.62,1.13,34.098,.7,1.59,.02,0x837c70)
 b(-51.62,.963,34.08,.67,1.23,.02,frame)
 b(-51.62,1.76,34.08,.67,.31,.02,0xeedfb8)
 bell(-51.8,1.74,34.05,.067)
 bell(-51.46,1.74,34.05,.11)
 // Wall-mounted pipe turns back into the wall below its clamps.
 const enamel=new MeshStandardMaterial({color:red,roughness:.42})
 const pipe=new Mesh(new CylinderGeometry(.025,.025,1.84,12),enamel)
 pipe.position.set(-51.19,h+2.22,34.21)
 scene.add(pipe)
 const elbow=new Mesh(new TorusGeometry(.068,.025,10,14,Math.PI/2),enamel)
 elbow.rotation.y=-Math.PI/2
 elbow.rotation.x=Math.PI
 elbow.position.set(-51.19,h+1.30,34.278)
 scene.add(elbow)
 b(-51.19,1.232,34.33,.05,.05,.104,red)
 for(const y of [1.48,2.58])b(-51.19,y,34.263,.064,.032,.175,0x82847d)
 for(const x of [-51.87,-51.39])b(x,1.26,34.059,.055,.19,.023,0x85857e)
 b(-51.62,1.026,34.059,.277,.241,.023,0xc7d1d5)
 const fireBox=(x,y,z,...rest)=>b(x,y,z,...rest)
 // Fire panel and return behind the riser, 121318 121–125.
 fireBox(-58.873,1.18,35.275,.137,1.65,1.02,frame)
 fireBox(-58.85,1.76,35.99,.15,.58,.4,0xb8ae96)
 for(const dz of [-.1,.1])fireBox(-58.765,1.76,35.99+dz,.023,.52,.19,frame)
 fireBox(-58.857,1.18,35.275,.17,1.65,.71,frame)
 fireBox(-58.766,1.58,35.275,.022,.018,.71,0x766c61)
 for(const z of [35.12,35.43])bell(-58.75,1.76,z,.082,true)
 fireBox(-58.87,2.12,34.86,.07,.07,.76,red)
 for(const z of [34.934,35.616])fireBox(-58.764,1.123,z,.026,1.49,.017,0x817b70)
 fireBox(-58.746,1.18,35.575,.046,.168,.032,0x52514d)
 fireBox(-58.753,1.38,35.275,.016,.139,.4,red)
 fireBox(-58.753,1.092,35.275,.016,.375,.37,0xd0cec7)
 for(const z of [35.17,35.35])for(let i=0;i<4;i++)
  fireBox(-58.741,1.205-i*.069,z,.012,.023,.125,0x585653)
 for(const y of [.26,1.19,2.31])fireBox(-58.87,y,34.48,.137,.054,.14,0x676460)
 fireBox(-58.87,.66,34.48,.105,.22,.105,frame)
 const cylinder=new Mesh(new CylinderGeometry(.083,.093,.56,18),tank.material)
 cylinder.position.set(-57.48,h+.32,35.51)
 scene.add(cylinder)
 b(-57.48,.038,35.51,.19,.076,.19,0x323535)
 b(-57.57,.34,35.51,.012,.19,.082,frame)
 b(-57.48,.613,35.51,.05,.068,.051,0x403f3e)
 b(-57.48,.653,35.51,.15,.08,.06,0x363433)

 b(-52.07,.014,36.2,7.86,.02,3.42,0xb5ae9c)
 for(const x of [-53.2,-51.55,-50]){
  b(x,.74,36.43,1.44,.08,.72,0x936548)
  for(const dx of [-.65,.65])b(x+dx,.35,36.43,.06,.7,.6,0x525456)
  b(x,1.05,36.53,.65,.44,.065,0x404749)
 }
}
