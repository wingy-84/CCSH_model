import * as T from 'three'

const referenceWestShift=4.727384615384615
export const chapterPoints=(westShift=referenceWestShift)=>({
 clue:{deck:1,x:westShift-58.087384615384615,z:36.52,radius:2.8},
 archive:{deck:2,x:westShift-58.2,z:42.52,radius:2.8}
})

export function chapterObstacle(deck,x,z,westShift=referenceWestShift,clearance=.28){
 const point=chapterPoints(westShift).archive
 const dx=Math.max(0,Math.abs(x-(point.x+.95))-.42)
 const dz=Math.max(0,Math.abs(z-(point.z+.16))-.20)
 return deck===point.deck&&dx*dx+dz*dz<clearance*clearance
}

export function chapterBlocks(state,deck,x,z,westShift=referenceWestShift){
 return state.started&&state.hasClue&&!state.finished&&chapterObstacle(deck,x,z,westShift)
}

export const initialChapterState=()=>({started:false,hasPhoto:false,hasClue:false,finished:false,attempts:0,hints:0})

export function chapterLocation(deck,x,z,westShift=referenceWestShift){
 const points=chapterPoints(westShift)
 for(const [name,p] of Object.entries(points))
  if(deck===p.deck&&Math.hypot(x-p.x,z-p.z)<=p.radius)return name
 return null
}

export function reduceChapter(state,action){
 if(action.type==='start')return {...state,started:true,hasPhoto:true}
 if(action.type==='clue'&&state.started&&state.hasPhoto&&!state.hasClue&&action.location==='clue')return {...state,hasClue:true}
 if(action.type==='answer'&&state.started&&state.hasPhoto&&state.hasClue&&!state.finished&&action.location==='archive'){
  if(String(action.value).trim()==='1004')return {...state,finished:true}
  return {...state,attempts:state.attempts+1}
 }
 if(action.type==='hint'&&state.started&&state.hasPhoto&&state.hasClue&&!state.finished)return {...state,hints:Math.min(2,(state.hints||0)+1)}
 if(action.type==='reset')return initialChapterState()
 return state
}

export function createChapter(scene,westShift=referenceWestShift){
 const {clue:cluePoint,archive:archivePoint}=chapterPoints(westShift)
 const root=document.createElement('div')
 root.className='escape-root'
 root.innerHTML=`
  <style>
   .escape-root{position:fixed;z-index:12;top:62px;right:14px;color:#f7f4e8;font:14px/1.5 system-ui,sans-serif;user-select:text}
   .escape-root button,.escape-root input{font:inherit}
   .escape-launch,.escape-action,.escape-close{border:0;border-radius:10px;padding:10px 14px;color:#fff;background:#173b38ed;box-shadow:0 4px 18px #081b1a55;cursor:pointer}
   .escape-launch{border:1px solid #d5c58a}
   .escape-action{background:#f1d983;color:#243631;font-weight:700}
   .escape-card{display:none;width:min(330px,calc(100vw - 32px));margin-top:8px;padding:16px;background:#153532f5;border:1px solid #d5c58a;border-radius:14px;box-shadow:0 8px 28px #081b1a66}
   .escape-card.open{display:block}.escape-card h2{font-size:18px;margin:0 0 8px}.escape-card p{margin:8px 0}.escape-card .muted{color:#c3d7c8;font-size:12px}.escape-card input{width:8em;padding:8px;border-radius:7px;border:1px solid #d5c58a;background:#fff;color:#142b28}
   .escape-progress{padding:8px 10px;border-radius:8px;background:#ffffff12}.escape-reset,.escape-hint{border:0;border-radius:8px;padding:7px 10px;color:#fff;background:#ffffff20;cursor:pointer}.escape-reset{margin-top:8px}.escape-hint{margin-top:5px}
   .escape-prompt{display:none;margin-top:8px}.escape-prompt.show{display:block}.escape-close{float:right;border:0;border-radius:8px;margin-left:6px;background:#ffffff20;color:white;padding:5px 9px;cursor:pointer}
   @media(pointer:coarse),(max-width:650px){.escape-root{top:56px;right:10px}.escape-launch{padding:8px 11px}.escape-card{max-height:55vh;overflow:auto}}
  </style>
  <button class="escape-launch" type="button">開始調查</button>
  <section class="escape-card" role="dialog" aria-live="polite" aria-label="校史調查">
   <button class="escape-dismiss escape-close" type="button" aria-label="關閉調查紀錄">收起</button><h2>留白的第七頁</h2><div class="escape-copy"></div>
  </section>
  <div class="escape-prompt"><button class="escape-action" type="button">調查（E）</button></div>`
 document.body.append(root)
 const launch=root.querySelector('.escape-launch'),card=root.querySelector('.escape-card'),copy=root.querySelector('.escape-copy'),prompt=root.querySelector('.escape-prompt'),action=root.querySelector('.escape-action')
 function makeMarker(point,title){
  const group=new T.Group(),gold=new T.MeshBasicMaterial({color:0xf2d780}),glow=new T.MeshBasicMaterial({color:0xffe8a4})
  const floor=point.deck*3.7
  const base=new T.Mesh(new T.CylinderGeometry(.42,.42,.045,28),gold)
  base.position.y=floor+.045
  const beacon=new T.Mesh(new T.SphereGeometry(.11,12,8),glow)
  beacon.position.y=floor+.42
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=96
  const ctx=canvas.getContext('2d');ctx.fillStyle='#183c38';ctx.strokeStyle='#f2d780';ctx.lineWidth=6
  ctx.beginPath();ctx.roundRect(5,5,246,86,18);ctx.fill();ctx.stroke()
  ctx.fillStyle='#fff6d5';ctx.font='bold 34px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,128,48)
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
  const label=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false}))
  label.position.y=floor+1.12;label.scale.set(1.42,.53,1)
  group.position.set(point.x,0,point.z);group.add(base,beacon,label);group.visible=false;scene.add(group)
  return group
 }
 const clueMarker=makeMarker(cluePoint,'調查線索'),archiveMarker=makeMarker(archivePoint,'檔案櫃')
 function makeCabinet(point){
  const group=new T.Group(),wood=new T.MeshStandardMaterial({color:0x76523b,roughness:.72}),inner=new T.MeshStandardMaterial({color:0x282522,roughness:.85}),brass=new T.MeshStandardMaterial({color:0xd6b65f,metalness:.62,roughness:.32})
  const floor=point.deck*3.7
  group.position.set(point.x+.95,0,point.z+.16)
  const carcass=new T.Mesh(new T.BoxGeometry(.84,1.18,.40),wood);carcass.position.y=floor+.59;group.add(carcass)
  const recess=new T.Mesh(new T.BoxGeometry(.70,1.02,.025),inner);recess.position.set(0,floor+.60,.214);group.add(recess)
  const door=new T.Group();door.position.set(-.38,floor+.08,.235)
  const leaf=new T.Mesh(new T.BoxGeometry(.72,1.08,.055),wood);leaf.position.set(.36,.54,0);door.add(leaf)
  for(const y of [.12,.94]){const hinge=new T.Mesh(new T.BoxGeometry(.06,.11,.07),brass);hinge.position.set(.03,y,.04);door.add(hinge)}
  const knob=new T.Mesh(new T.SphereGeometry(.045,10,8),brass);knob.position.set(.64,.54,.07);door.add(knob)
  group.add(door)
  const plaque=new T.Mesh(new T.BoxGeometry(.38,.16,.025),brass);plaque.position.set(0,floor+1.12,.225);group.add(plaque)
  const pageCanvas=document.createElement('canvas');pageCanvas.width=512;pageCanvas.height=768
  const pageContext=pageCanvas.getContext('2d')
  pageContext.fillStyle='#e8dfc5';pageContext.fillRect(0,0,512,768)
  pageContext.strokeStyle='#8a7955';pageContext.lineWidth=8;pageContext.strokeRect(24,24,464,720)
  pageContext.fillStyle='#273d35';pageContext.textAlign='center';pageContext.textBaseline='middle'
  pageContext.font='bold 43px system-ui';pageContext.fillText('校史展覽｜第七頁',256,92)
  pageContext.font='bold 36px system-ui';pageContext.fillText('夜航社值週紀錄',256,192)
  pageContext.font='28px system-ui';pageContext.fillText('10 月 4 日',256,260)
  pageContext.textAlign='left';pageContext.font='25px system-ui'
  pageContext.fillText('器材借用單與故障回報',64,366)
  pageContext.fillText('請一併留在校史夾頁。',64,414)
  pageContext.fillText('我們只希望下一屆不必',64,502)
  pageContext.fillText('再從頭說明一次。',64,550)
  const pageTexture=new T.CanvasTexture(pageCanvas);pageTexture.colorSpace=T.SRGBColorSpace
  const page=new T.Mesh(new T.PlaneGeometry(.34,.51),new T.MeshBasicMaterial({map:pageTexture,side:T.DoubleSide}))
  page.position.set(0,floor+.62,.247);page.visible=false;group.add(page)
  group.visible=false
  scene.add(group)
  return {group,door,page}
 }
 const cabinet=makeCabinet(archivePoint)
 let state=initialChapterState(),location=null
 try{const saved=JSON.parse(localStorage.getItem('ccsh-escape-chapter-1'));if(saved&&typeof saved==='object')state={...state,...saved,hasPhoto:saved.hasPhoto??!!saved.started,hints:saved.hints||0}}catch{}
 function persist(){try{localStorage.setItem('ccsh-escape-chapter-1',JSON.stringify(state))}catch{}}
 function show(html){copy.innerHTML=html;card.classList.add('open')}
 function render(){
  launch.textContent=state.finished?'重看章節結尾':state.started?'調查紀錄':'開始調查'
  launch.hidden=!!location
  if(state.finished)show('<p>夾頁裡不是失蹤者名單，而是夜航社留下的求助紀錄：器材借用單和故障回報曾多次被延後處理。整理展覽時，這些紙頁被漏收；故事沒有指向任何特定人物。</p><p>「請把兩份紀錄一併留在校史夾頁。我們只希望下一屆不必再從頭說明一次。」</p><p class="muted">你把漏收的紀錄放回展覽。第一章完成，進度已保存在這台裝置。</p>')
  else if(location==='clue'&&state.hasClue)show('<p class="escape-progress">線索 2 / 2　·　下一步：前往三樓方格牆梯附近</p><p>公告殘頁記著夜航社第一張器材借用單：10 月 4 日。</p><p>帶著線索前往三樓，查看靠近方格牆梯的檔案櫃。</p>')
  else if(location==='archive'&&state.hasClue)show(`<p class="escape-progress">線索 2 / 2　·　目標：核對檔案櫃日期</p><p>櫃門要求輸入「月月日日」。線索記著夜航社第一張借用單的日期。</p><form class="escape-form"><label>四位數日期 <input name="code" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" aria-label="輸入四位數日期"></label> <button class="escape-action" type="submit">核對</button></form><p class="muted">${state.attempts?`目前嘗試 ${state.attempts} 次。`:''}可回二樓重新查看線索。</p>${state.hints?`<p class="escape-progress">提示 ${state.hints}：${state.hints===1?'格式是月月日日，月份與日期各補成兩位數。':'線索中的日期是十月四日，月份和日期各補成兩位數。'}</p>`:''}${state.hints<2?'<button type="button" class="escape-hint">顯示提示</button>':''}`)
  else if(state.started)show(`<p class="escape-progress">線索 ${state.hasPhoto?'1':'0'} / 2</p><p>${state.hasClue?'目標：前往三樓檔案櫃，將日期換成四位數。':'委託附圖是一張黑白樓梯照；方格窗牆指向忠孝樓西棟樓梯。目標：前往二樓平台取得第二項線索。'}</p><p class="muted">${state.hasClue?'在二樓附近按 E 可重看日期線索。':'選擇視角「西棟方格牆梯 · 一樓起步」，沿樓梯上到二樓。'}</p>`)
  else show('<p>正在清點校史展覽資料的匿名整理者發現頁碼少了第七頁，委託你確認是否有社團紀錄被漏收。附圖中的方格窗牆指向忠孝樓西棟樓梯；委託沒有指認任何人。</p><p class="muted">選擇視角「西棟方格牆梯 · 一樓起步」，走到二樓平台開始調查。</p><button class="escape-action escape-begin" type="button">接受委託</button>')
  const begin=root.querySelector('.escape-begin')
  if(begin)begin.onclick=()=>{state=reduceChapter(state,{type:'start'});persist();render()}
  const form=root.querySelector('.escape-form')
  if(form)form.onsubmit=e=>{e.preventDefault();state=reduceChapter(state,{type:'answer',value:new FormData(form).get('code'),location});persist();render()}
  const hint=root.querySelector('.escape-hint')
  if(hint)hint.onclick=()=>{state=reduceChapter(state,{type:'hint'});persist();render()}
  if(state.started&&!state.finished){
   const reset=document.createElement('button');reset.type='button';reset.className='escape-reset';reset.textContent='重設本章'
   reset.onclick=()=>{if(confirm('要清除本章線索與進度嗎？')){state=reduceChapter(state,{type:'reset'});persist();card.classList.remove('open');render()}}
   copy.append(reset)
  }
 }
 function interact(){
  if(!state.started){render();card.classList.add('open');return}
  if(location==='clue'&&!state.hasClue){state=reduceChapter(state,{type:'clue',location});persist();show('<p>公告殘頁寫著：<strong>夜航社第一張器材借用單：10 月 4 日。</strong></p><p>帶著日期前往三樓，查看靠近方格牆梯的檔案櫃。</p>');render();return}
  if(location==='archive'&&state.hasClue){render();card.classList.add('open')}
 }
 launch.onclick=()=>{card.classList.toggle('open');render();card.classList.add('open')}
 root.querySelector('.escape-dismiss').onclick=()=>card.classList.remove('open')
 action.onclick=interact
 root.addEventListener('keydown',e=>{if(e.code==='Escape')card.classList.remove('open')})
 addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&location){e.preventDefault();interact()}})
 function update(deck,x,z){
  location=state.started?chapterLocation(deck,x,z,westShift):null
  clueMarker.visible=state.started&&!state.hasClue&&!state.finished
  archiveMarker.visible=state.started&&state.hasClue&&!state.finished
  cabinet.group.visible=state.started&&state.hasClue
  cabinet.page.visible=state.finished
  const doorAngle=state.finished?-1.08:0
  if(cabinet.door.rotation.y!==doorAngle){cabinet.door.rotation.y=doorAngle;cabinet.door.updateMatrix();cabinet.door.updateMatrixWorld(true)}
  prompt.classList.toggle('show',!!location&&!state.finished)
  action.textContent=location==='clue'?(state.hasClue?'查看線索（E）':'取得線索（E）'):location==='archive'?'查看檔案櫃（E）':'調查（E）'
  launch.hidden=!!location
 }
 render()
 card.classList.remove('open')
 return {update,blocks:(deck,x,z)=>chapterBlocks(state,deck,x,z,westShift)}
}
