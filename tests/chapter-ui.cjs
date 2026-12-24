const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('file://'+process.cwd()+'/index.html',{timeout:90000})
  await page.getByRole('button',{name:'開始調查'}).click()
  assert.equal(await page.locator('.escape-card').isVisible(),true,'調查入口應顯示章節介紹')
  await page.getByRole('button',{name:'接受委託'}).click()
  await page.waitForTimeout(150)
  assert.equal(await page.locator('.escape-card').isVisible(),true,'玩家離開互動點時調查說明仍應保持開啟')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ccsh-escape-chapter-1')).started),true,'開始狀態應保存')
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('button',{name:'重設本章'}).click()
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ccsh-escape-chapter-1')).started),false,'重設後應清除已開始狀態')
  await page.evaluate(()=>localStorage.setItem('ccsh-escape-chapter-1',JSON.stringify({started:true,hasClue:true,finished:false,attempts:0,hints:0})))
  await page.reload()
  assert.equal(await page.locator('.escape-card').isVisible(),false,'讀取已保存進度時不應自動遮住場景')
  assert.equal(await page.getByRole('button',{name:'調查紀錄'}).isVisible(),true,'已保存的章節應能從調查紀錄按鈕開啟')
  assert.deepEqual(errors,[],'頁面不可產生 JavaScript 錯誤')
  console.log('Escape chapter UI, persistence and open-card behavior OK')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
