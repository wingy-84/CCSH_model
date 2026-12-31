// Local west-wing axes. The fire cabinet is on the east face of the
// service block. The WC starts at its south return, not at the stair screen.
// 100416 79–83: first nosing to WC face, 170957 24–27: side passage.
// 121318 frames 111–123. The 3F riser meets the open gallery parapet.
export const galleryFace=-58.9
// 121318, frames 120–127: roughly eight courses from the riser to the
// end of the cabinet wall. Preserve the stair and stacked door datums.
import {approachLength} from '../../core/west-survey.js'
export const wcCorner={east:-61.47,jamb:-63.91,west:-65.30,z:39.575,screen:41.52,wall:.15}
export const approachShift=wcCorner.z+wcCorner.wall/2-approachLength-34.48
export const cabinetShift={x:wcCorner.east+58.9,z:wcCorner.z-36.43}
const {east:sharedEast,jamb,west,z,screen,wall}=wcCorner
export function wcMove(k,x,v){
 if(k!==2&&k!==3)return null
 if(v<=33.48||x<west-.28||x> -56)return null
 if(k===2&&v<34.64)return null
 const east=k===2?galleryFace:sharedEast
 if(v<=z+.35){
  if(x<east+.49)return 0
  if(k===2&&x> -58.72)return null
  return x<=-57.58?k:0
 }
 if(v<=screen-.35){
  if(x<west+.35)return 0
  if(k===2&&x> -58.72)return null
  return x<=-57.56?k:0
 }
 return k===3?0:null
}
export function westRestroom(b,k){
 const east=k===2?galleryFace:sharedEast
 const h=k*3.7,stone=0x9c9990,trim=0xe5e3d9
 const panel=(a,c,n,s,bottom,top,color=stone)=>b((a+c)/2,h+(bottom+top)/2,(n+s)/2,c-a,top-bottom,s-n,color)
 const face=(a,c,bottom,top,color)=>panel(a,c,z-wall/2,z+wall/2,bottom,top,color)
 // Shared 2F–4F entrance. The 2F accessible cubicle is separate.
 const left=jamb+.16,right=left+.95
 {
  // The side bay continues in the same plane, as on 2F. The only
  // partition at the jamb is behind the doors, never in the landing.
  const sideRight=left-.21,sideLeft=sideRight-.85
  face(west,sideLeft,0,3.24)
  face(sideRight,left,0,3.24)
  face(sideLeft,sideRight,2.46,3.24)
  panel(sideLeft,sideRight,z-1.77,z,0,.012,0xcadddf)
  panel(sideLeft,sideRight,z-1.75,z-1.68,0,2.46,0xa7c8e0)
  for(const x of [sideLeft,sideRight]){
   panel(x-.03,x+.03,z-1.68,z-.05,0,2.46,0xabccdd)
   panel(x-.029,x+.029,z-.05,z+.094,0,2.47,trim)
  }
  panel(sideLeft,sideRight,z-.05,z+.09,2.43,2.49,trim)
  panel(sideLeft,sideRight,z-.04,z+.01,2.06,2.43,0xbcd4df)
  panel(sideLeft,sideRight,z-.05,z+.04,2,2.06,trim)
  for(let i=1;i<=4;i++)face(west,sideLeft-.03,i*.58-.007,i*.58+.007,0x706d66)
  face(right,east,0,3.24)
  face(left,right,2.46,3.24)
  panel(east-.16,east,k===1?34.90:k===2?34.54+approachShift:34.54,z-wall/2,0,3.24)
  if(k!==1)panel(west-.14,west,34.54,screen,0,3.24)
  panel(west,east-.16,z-1.89,z-1.77,0,3.24)
  // Provisional privacy screen, using the 2F visible finishes as a guide.
  panel(left,right,z-1.76,z-1.69,0,2.48,0xa7c8e0)
  panel(left,right,z-1.69,z,0,.011,0xcadddf)
  for(const x of [left,right]){
   panel(x-.03,x+.03,z-1.69,z-.05,0,2.46,0xabccdd)
   panel(x-.029,x+.029,z-.05,z+.094,0,2.47,trim)
  }
  panel(left,right,z-.05,z+.09,2.43,2.49,trim)
  panel(left,right,z-.045,z+.01,2.06,2.43,0xbcd4df)
  panel(left,right,z-.045,z+.046,2,2.06,trim)
  // 100416 82.55–85.55. Keep the 23 blades, hinges, low vent and
  // raised tile plinth in the same reference frame as the two jambs.
  const pitch=(.91-.049)/23
  for(let i=0;i<23;i++){
   const y=.9045+i*pitch
   panel(left+.08,right-.08,z+.067,z+.081,y,y+pitch,0xc96a29)
   panel(left+.08,right-.08,z+.082,z+.093,y,y+.005,0x76391c)
  }
  for(const y of [.88,1.79])panel(left+.045,right-.045,z+.05,z+.115,y-.0245,y+.0245,0xab5325)
  for(const y of [.932,1.735])panel(left+.025,left+.042,z+.10,z+.122,y-.057,y+.057,0xbe9256)
  panel(left,right,z-.11,z+.04,0,.07,0xbcbcb3)
  panel(left+.035,left+.075,z-.92,z-.12,0,2.26,0x7595aa)
  panel(left+.076,left+.088,z-.775,z-.485,.235,.725,0x343b40)
  for(let j=0;j<12;j++)panel(left+.089,left+.102,z-.762,z-.498,.266+j*.039,.28+j*.039,0xc2c5bf)
  panel(left,left+.39,z-1.4,z-.92,0,2.46,0xabccdd)
  panel(sideLeft,sideRight,z-1.68,z-.68,.012,.165,0xa7bfc8)
  panel(sideLeft+.035,sideRight-.035,z-1.01,z-.96,.165,2.04,0xd7dce1)
  for(const x of [sideLeft+.035,sideRight-.035])panel(x-.026,x+.026,z-1.03,z-.94,.165,2.1,0x709aaf)
  for(let j=1;j<=13;j++){
   const y=j*.079
   panel(left,left+.39,z-.92,z-.916,y,y+.004,0x8da6b5)
   panel(left+.39,left+.394,z-1.4,z-.92,y,y+.004,0x8da6b5)
  }
  for(let i=1;i<12;i++)panel(left+.079*i,left+.079*i+.004,z-1.66,z-.12,.011,.013,0x8da6b5)
  for(let j=2;j<21;j++)panel(left,right,z-j*.079,z-j*.079+.004,.011,.013,0x8da6b5)
  for(const x of [left+.042,right-.042])panel(x-.022,x+.022,z-.024,z+.044,.79,2,0x92512c)
  panel(right+.12,right+.30,z+.076,z+.09,1.46,1.65,0xa64f6c)
  panel(right+.15,right+.27,z+.091,z+.096,1.52,1.58,trim)
  if(k===3){
   panel(west,-57.28,33.48,screen,-.17,0,0x65666a)
   panel(-57.28,-57.13,34.54,screen,0,3.24)
   panel(west,-57.28,screen-.10,screen,0,3.24)
   panel(west,-57.13,34.54,screen,3.24,3.35,trim)
   panel(east,east+.15,z-1.46,z-.80,.32,1.94,trim)
   panel(east,east+.11,z-.76,z-.18,1.46,2.03,0xd4cbb2)
   panel(east,east+.12,z-1.73,z-1.63,0,3.24,0x96372d)
   for(const d of [z-1.31,z-1])b(east+.17,h+1.76,d,.05,.13,.13,0xae2829)
  }
 }
 for(let i=1;i<=5;i++){
  const a=i===5?west:right+.03
  b((a+east)/2,h+i*.58,z+.08,east-a,.014,.01,0x706d66)
 }
 b(east-.45,h+1.11,z+.088,.153,.092,.027,0xafa38a)
 for(const dx of [-.033,.033])b(east-.45+dx,h+1.11,z+.105,.043,.048,.014,trim)
}
