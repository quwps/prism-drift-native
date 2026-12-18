const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:860}})
 const url=process.env.GAME_URL||'http://127.0.0.1:8080/'
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.warn(m.text())})
 page.setDefaultTimeout(7000)
 await page.goto(url)
 await page.waitForSelector('#q')
 const snap=name=>page.screenshot({path:'captures/'+name+'.png'})
 await snap('opening')
 assert.equal(await page.locator('#o').count(),0)
 await page.evaluate(()=>{gameLoop(20);updateTemp()})
 await page.click('#upgrade-q-11')
 await page.click('#a')
 await page.click('#clickable-a-11')
 await snap('story')
 await page.click('#clickable-a-42')
 await page.evaluate(()=>{save();options.autosave=false;const key=getModID(),data=JSON.parse(decodeURIComponent(escape(atob(localStorage[key]))));data.time-=90000;localStorage[key]=btoa(unescape(encodeURIComponent(JSON.stringify(data))))})
 await page.reload()
 await page.waitForFunction(()=>player.q.total.gt(180))
 assert(await page.evaluate(()=>hasUpgrade('q',11)))
 console.log('Reload and offline credit passed')
 await page.click('#g')
 // Tap the actual output in this test context without changing the speaker path.
 await page.evaluate(()=>{
  const connect=GainNode.prototype.connect
  GainNode.prototype.connect=function(destination,...args){
   if(destination===this.context.destination){
    const meter=this.context.createAnalyser()
    connect.call(this,meter)
    const data=new Float32Array(meter.fftSize)
    const sample=()=>{
     meter.getFloatTimeDomainData(data)
     if(data.some(x=>Math.abs(x)>.001))window.heardNote=true
     else if(this.context.currentTime<1)requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
   }
   return connect.call(this,destination,...args)
  }
 })
 await page.click('#clickable-g-12')
 await page.waitForFunction(()=>resonator.state==='running' && window.heardNote)
 await page.click('#clickable-g-22')
 await page.click('#clickable-g-22')
 await page.waitForFunction(()=>player.g.pours===1)
 await page.waitForFunction(()=>!player.offTime && !document.querySelector('.popup'),null,{timeout:15000})
 await snap('instruments')
 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>!tmp.other.splitScreen && !document.querySelector('#treeTab'))
 await page.locator('#treeCanvas').waitFor({state:'hidden'})
 await snap('mobile')
 assert(await page.evaluate(()=>[...document.querySelectorAll('.clickable')].every(el=>el.getBoundingClientRect().right<=innerWidth+1)))
 await page.reload()
 await page.waitForFunction(()=>player.g.pours===1 && player.g.sound)
 console.log('Bell waveform, mobile controls and saved instrument state passed')
 console.log('Mobile width',await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]))
 const run=await browser.newPage()
 run.on('pageerror',e=>errors.push(e.message))
 await run.goto(url)
 await run.waitForSelector('#q')
 console.log('Expedition',await run.evaluate(fs.readFileSync('tests/route.js','utf8')+';expedition()'))
 // Reconstruct the version-one save shape from a legitimately completed first voyage.
 await run.evaluate(()=>{
  save()
  const key=getModID(), data=JSON.parse(decodeURIComponent(escape(atob(localStorage[key]))))
  data.version=1
  data.keepGoing=true
  for(const id of ['b','h','r','c','t','d']){
   delete data[id];delete data.subtabs[id];delete data.infoboxes[id]
  }
  localStorage[key]=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
  options.autosave=false
 })
 await run.reload()
 await run.waitForSelector('#t')
 assert(await run.evaluate(()=>firstVoyage()&&!tmp.gameEnded&&!player.keepGoing&&player.a.achievements.length===98&&VERSION.num===2))
 console.log('Completed v1 save shape upgraded to v2')
 await run.waitForFunction(()=>!document.querySelector('.popup'))
 for(const [id,tab,key] of [['b','Valves',23],['r','Dive',11],['h','Kiln',22],['c','Helm',23],['d','Trials'],['t','Tower']]){
  await run.locator('#'+id).click()
  await run.getByText(tab,{exact:true}).last().click()
  if(key)await run.click('#clickable-'+id+'-'+key)
  await run.screenshot({path:'captures/'+id+'.png'})
  if(id==='b'||id==='c'){
   await run.setViewportSize({width:390,height:844})
   await run.waitForFunction(()=>!tmp.other.splitScreen)
   await run.screenshot({path:'captures/'+id+'-phone.png'})
   const controls=run.locator('[id^="clickable-'+id+'-"]')
   assert(await controls.count()===6)
   assert(await controls.evaluateAll(items=>items.every(btn=>btn.getBoundingClientRect().left>=0&&btn.getBoundingClientRect().right<=innerWidth)))
   await run.setViewportSize({width:1280,height:860})
   await run.waitForFunction(()=>tmp.other.splitScreen)
  }
 }
 await run.click('#clickable-t-12')
 assert(await run.evaluate(()=>!isEndgame()))
 await run.evaluate(()=>{save()})
 await run.reload()
 await run.waitForSelector('#t')
 assert(await run.evaluate(()=>player.r.depth===1))
 console.log('Beyond the Bell',await run.evaluate(fs.readFileSync('tests/route.js','utf8')+';beyond(false)'))
 await run.click('#t')
 await run.getByText('Projects',{exact:true}).click()
 await run.screenshot({path:'captures/projects.png'})
 await run.getByText('Tower',{exact:true}).click()
 assert.match(await run.locator('button.t.reset').innerText(),/eight lenses installed/i)
 await run.screenshot({path:'captures/lantern.png'})
 await run.click('#clickable-t-12')
 await run.waitForFunction(()=>tmp.gameEnded)
 await run.screenshot({path:'captures/end.png'})
 const images=await run.evaluate(async()=>Promise.all(Array.from({length:98},async(_,i)=>{let img=new Image();img.src=crystal(i);await img.decode();return img.naturalWidth>0})))
 assert(images.every(Boolean))
 assert.deepEqual(errors,[])
 console.log('All 98 illustrations decoded. No uncaught errors.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
