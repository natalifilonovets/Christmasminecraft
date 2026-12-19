const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const file of ['dist/index.html','Winter-Blockcraft.html']){
 const page=await browser.newPage()
 await page.goto(require('node:url').pathToFileURL(require('node:path').resolve(file)).href)
 for(const [width,height] of [[1366,768],[1024,768],[390,844],[320,640]]){
 await page.setViewportSize({width,height})
 const link=page.locator('.channel')
 assert.equal(await link.getAttribute('href'),'https://t.me/cherryladyenglish')
 assert.equal(await link.getAttribute('target'),'_blank')
 const a=await link.boundingBox(),b=await page.locator('.teacherSide').boundingBox()
 assert(a.x+a.width<b.x && a.y+a.height<=height)
 await link.click({trial:true})
 }
 console.log(file,'Telegram link OK')
 await page.close()
 }
 }finally{await browser.close()}
})()
