const assert=require('node:assert/strict')
const esbuild=require('esbuild')
const source=esbuild.buildSync({entryPoints:['src/game/chapter.js'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text
const loaded={exports:{}}
new Function('module','exports',source)(loaded,loaded.exports)
const {chapterLocation,chapterPoints,initialChapterState,reduceChapter}=loaded.exports
const layoutSource=esbuild.buildSync({entryPoints:['src/core/layout.js'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text
const layout={exports:{}}
new Function('module','exports',layoutSource)(layout,layout.exports)
const westShift=layout.exports.buildLayout().westShift
const points=chapterPoints(westShift)

assert.ok(Math.abs(points.clue.x+53.36)<1e-9,'二樓線索點應對齊既有平台視角')
assert.ok(Math.abs(points.archive.x-(westShift-58.2))<1e-9,'三樓檔案櫃點應套用校舍 westShift')
assert.equal(chapterLocation(1,points.clue.x,points.clue.z,westShift),'clue','二樓平台應可取得線索')
assert.equal(chapterLocation(0,points.clue.x,points.clue.z,westShift),null,'同一平面座標的錯誤樓層不可觸發')
assert.equal(chapterLocation(2,points.archive.x,points.archive.z,westShift),'archive','三樓檔案櫃位置應可互動')
assert.equal(chapterLocation(2,points.clue.x,points.clue.z,westShift),null,'離開互動範圍不可觸發')
const shifted=chapterPoints(10)
assert.equal(chapterLocation(2,shifted.archive.x,shifted.archive.z,10),'archive','樓層錨點應跟隨可變 westShift')

let state=initialChapterState()
state=reduceChapter(state,{type:'clue',location:'clue'})
assert.equal(state.hasClue,false,'未開始調查不可取得線索')
state=reduceChapter(state,{type:'hint'})
assert.equal(state.hints,0,'未取得線索前不可使用謎題提示')
state=reduceChapter(state,{type:'start'})
state=reduceChapter(state,{type:'answer',value:'1004',location:'archive'})
assert.equal(state.finished,false,'未取得線索不可直接完成')
state=reduceChapter(state,{type:'clue',location:'clue'})
state=reduceChapter(state,{type:'answer',value:'1004',location:'clue'})
assert.equal(state.finished,false,'必須在三樓檔案櫃輸入')
state=reduceChapter(state,{type:'answer',value:'0410',location:'archive'})
assert.equal(state.finished,false,'錯誤日期不可完成章節')
assert.equal(state.attempts,1,'錯誤答案需記錄嘗試次數')
state=reduceChapter(state,{type:'hint'})
state=reduceChapter(state,{type:'hint'})
state=reduceChapter(state,{type:'hint'})
assert.equal(state.hints,2,'提示等級最多兩級')
state=reduceChapter(state,{type:'answer',value:'1004',location:'archive'})
assert.equal(state.finished,true,'正確日期應完成章節')
state=reduceChapter(state,{type:'reset'})
assert.deepEqual(state,initialChapterState(),'重設應清除線索、答案嘗試及提示')
console.log('Escape chapter locations and progression OK')
