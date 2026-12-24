const assert=require('node:assert/strict')
const esbuild=require('esbuild')
const source=esbuild.buildSync({entryPoints:['src/game/chapter.js'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text
const loaded={exports:{}}
new Function('module','exports',source)(loaded,loaded.exports)
const {chapterLocation,initialChapterState,reduceChapter}=loaded.exports

assert.equal(chapterLocation(1,-53.36,36.52),'clue','二樓平台應可取得線索')
assert.equal(chapterLocation(0,-53.36,36.52),null,'同一平面座標的錯誤樓層不可觸發')
assert.equal(chapterLocation(2,-58.2,42.52),'archive','三樓檔案櫃位置應可互動')
assert.equal(chapterLocation(2,-53.36,36.52),null,'離開互動範圍不可觸發')

let state=initialChapterState()
state=reduceChapter(state,{type:'clue',location:'clue'})
assert.equal(state.hasClue,false,'未開始調查不可取得線索')
state=reduceChapter(state,{type:'start'})
state=reduceChapter(state,{type:'answer',value:'1004',location:'archive'})
assert.equal(state.finished,false,'未取得線索不可直接完成')
state=reduceChapter(state,{type:'clue',location:'clue'})
state=reduceChapter(state,{type:'answer',value:'1004',location:'clue'})
assert.equal(state.finished,false,'必須在三樓檔案櫃輸入')
state=reduceChapter(state,{type:'answer',value:'0410',location:'archive'})
assert.equal(state.finished,false,'錯誤日期不可完成章節')
assert.equal(state.attempts,1,'錯誤答案需記錄嘗試次數')
state=reduceChapter(state,{type:'answer',value:'1004',location:'archive'})
assert.equal(state.finished,true,'正確日期應完成章節')
console.log('Escape chapter locations and progression OK')
