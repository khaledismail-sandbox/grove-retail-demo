const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
async function verify(){
 const live=process.env.LIVE_URL
 const key=fs.readFileSync('browser-key.txt','utf8').trim()
 if(!/^client-[a-zA-Z0-9_-]+$/.test(key||''))throw Error('Client SDK key required')
 const js=require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,minify:true,write:false,define:{CLIENT_KEY:JSON.stringify(key)}}).outputFiles[0].text
 fs.mkdirSync('dist',{recursive:true})
 fs.copyFileSync('power.html','dist/power.html')
 fs.writeFileSync('dist/index.html',fs.readFileSync('index.html','utf8').replace('PHOTO',fs.readFileSync('picks.jpg','base64')).replace('APPJS',()=>js))
 if(live){
  assert.equal(live,'https://khaledismail-sandbox.github.io/grove-retail-demo/')
  console.log('Checking public URL',live)
 }
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']})
 try{
 await require('./verify-power.cjs')(browser,live)
 const context=await browser.newContext()
 const blocked=[]
 await context.route(/^https?:/,route=>{
 const u=new URL(route.request().url())
 if(live && u.href===live && route.request().isNavigationRequest())return route.continue()
 if(u.origin==='https://featureassets.org'&&u.pathname==='/v1/initialize')return route.continue()
 blocked.push(u.pathname);return route.abort()
 })
 for(const n of [7,8,9]){
 const p=await context.newPage()
 if(n===8)await p.setViewportSize({width:390,height:844})
 p.on('requestfailed',r=>console.log('Connection failed',new URL(r.url()).pathname))
 p.on('response',r=>{if(r.url().startsWith('https://featureassets.org/'))console.log('Initialization HTTP',r.status())})
 const response=await p.goto(live||require('node:url').pathToFileURL(__dirname+'/dist/index.html').href)
 if(live){
  assert.equal(response.status(),200)
  assert((await response.body()).equals(fs.readFileSync('dist/index.html')),'Published build mismatch')
 }
 assert.equal(await p.getAttribute('a[href="power.html"]','href'),'power.html')
 if(n===9){await p.fill('#id','SE_demo_009');await p.press('#id','Enter')}else await p.click('button[value="SE_demo_00'+n+'"]')
 await p.waitForSelector('#shop:visible,#retry:visible',{timeout:20000})
 if(await p.isVisible('#retry'))throw Error((await p.getAttribute('#status','data-reason')).replaceAll(key,'[redacted]'))
 assert.equal(await p.innerText('#who'),'SE_demo_00'+n)
 await p.reload()
 await p.waitForSelector('#shop:visible')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log('Offer button',await p.innerText('#cta'))
 await p.click('#add0');await p.click('#basket')
 const got=await p.evaluate(()=>[document.querySelector('#title').innerText,document.querySelector('#limit').innerText,!document.querySelector('#meter').hidden,document.querySelector('#total').innerText])
 console.log('Shopper',n,got)
 const threshold=Number(got[1].match(/AED ([0-9.]+)/)[1])
 const percent=Number((await p.innerText('#deal')).split('%')[0])||0
 assert(got[0].length>0&&threshold>0)
 assert.equal(got[3],'AED '+Number((120*(1-percent/100)+(threshold>120?10:0)).toFixed(2)))
 if(got[2])assert.equal(await p.innerText('#remaining'),threshold<=120?'Free delivery unlocked!':'AED '+Number((threshold-120).toFixed(2))+' to free delivery')
 await p.click('#checkout');await p.waitForSelector('#done:visible');await p.click('#done button')
 await p.click('#out');await p.waitForSelector('#login:visible')
 await p.close()
 }
 await context.close()
 assert.deepEqual(blocked,[])
 console.log('All logins and orders verified. No event requests.')
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e.message.slice(0,300));process.exitCode=1})
