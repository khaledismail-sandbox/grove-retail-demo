const assert=require('node:assert/strict')
const fs=require('node:fs')
module.exports=async function checkPower(browser,live){
 const url=live?new URL('power.html',live).href:require('node:url').pathToFileURL(__dirname+'/dist/power.html').href
 const context=await browser.newContext({serviceWorkers:'block'})
 const p=await context.newPage()
 const unexpected=[]
 p.on('pageerror',e=>unexpected.push(e.message))
 p.on('request',r=>{if(r.url()!==url)unexpected.push(r.url())})
 await context.route(/^https?:/,r=>r.request().url()===url?r.continue():r.abort())
 const response=await p.goto(url)
 if(live){
  assert.equal(response.status(),200)
  assert((await response.body()).equals(fs.readFileSync('dist/power.html')),'Published calculator mismatch')
 }
 const text=id=>p.textContent('#'+id)
 const sample=async(total,days)=>{
  assert.equal(await text('total'),total)
  assert.equal(await text('days'),days)
  assert(await p.isVisible('#outputs'))
 }
 for(const width of [1366,850,390,320]){
  await p.setViewportSize({width,height:844})
  await sample('29,502','15')
  assert.equal(await text('mde'),'+10.27%')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.querySelectorAll('#chart circle').length===3))
 }
 await p.fill('#lift','20')
 await sample('7,682','4')
 await p.fill('#lift','10')
 await p.locator('#share').evaluate(s=>{s.value='25';s.dispatchEvent(new Event('input',{bubbles:true}))})
 await sample('39,000','20')
 assert.match(await text('control'),/29,250/)
 assert.match(await text('treatment'),/9,750/)
 await p.fill('#base','25')
 await p.fill('#lift','5')
 await p.fill('#daily','5000')
 await p.selectOption('#confidence','99%')
 await p.selectOption('#power','90%')
 await p.locator('#share').evaluate(s=>{s.value='70';s.dispatchEvent(new Event('input',{bubbles:true}))})
 await sample('86,602','18')
 await p.fill('#windowDays','1')
 assert.match(await text('insight'),/17 more days/)
 for(const [field,bad] of [['base',''],['base','100'],['lift','0'],['lift','300'],['daily','0'],['daily','3.5'],['windowDays','-1']]){
  const old=await p.inputValue('#'+field)
  await p.fill('#'+field,bad)
  assert(await p.isHidden('#outputs'))
  assert(await text('error'))
  await p.fill('#'+field,old)
 }
 await p.click('button[type=reset]')
 await p.waitForFunction(()=>document.getElementById('total').textContent==='29,502')
 await sample('29,502','15')
 assert.equal(await p.getAttribute('.back','href'),'./')
 assert(await p.evaluate(()=>!sessionStorage.length&&!localStorage.length))
 await context.close()
 assert.deepEqual(unexpected,[])
 console.log('Power calculator passed: sample sizes, MDE, splits, errors, reset, four widths, zero secondary requests',url)
}
