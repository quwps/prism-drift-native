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
 assert(await page.evaluate(()=>player.infoboxes.q.keeper===true))
 assert.equal(await page.locator('#o').count(),0)
 assert.equal(await page.locator('#upgrade-q-11,#x,#f,#m,#dock').count(),0)
 await page.click('.story-title')
 await page.waitForSelector('.story-text')
 await page.click('.story-title')
 for(let cycle=0;cycle<3;cycle++){
  await page.evaluate(()=>{gameLoop(130);updateTemp()})
  assert(await page.evaluate(()=>!tmp.f.canReset&&!tmp.q.upgrades[11].unlocked))
  for(let i=1;i<=3;i++){
   await page.click('#clickable-q-11')
   assert.equal(await page.evaluate(()=>works().temper),i)
  }
  await page.click('#upgrade-q-11')
  assert.equal(await page.locator('#upgrade-q-12').count(),0)
  await page.evaluate(()=>{gameLoop(1000);updateTemp()})
  for(const k of [21,12,22])await page.click('#upgrade-q-'+k)
  if(cycle===2)break
  if(!cycle){
   await snap('quartz')
   page.once('dialog',d=>d.dismiss())
   await page.click('#clickable-q-12')
   assert(await page.evaluate(()=>hasUpgrade('q',22)))
  }
  page.once('dialog',d=>d.accept())
  await page.click('#clickable-q-12')
  await page.waitForFunction(n=>works().keels===n&&works().temper===0,cycle+1)
 }
 await page.click('#m')
 await page.click('#buyable-m-11')
 await page.click('#clickable-m-61')
 await page.waitForFunction(()=>rankOf('m',11)>=5)
 await page.waitForSelector('#buyable-m-12')
 await snap('loom')
 await page.evaluate(()=>{save();options.autosave=false})
 await page.reload()
 await page.waitForSelector('#buyable-m-12')
 assert(await page.evaluate(()=>rankOf('m',11)>=5&&works().keels===2&&works().temper===3))
 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>!tmp.other.splitScreen)
 await snap('loom-phone')
 await page.setViewportSize({width:1280,height:860})
 await page.waitForFunction(()=>tmp.other.splitScreen)
 await page.click('#clickable-tree-tab-21')
 await page.waitForSelector('#f')
 await page.evaluate(()=>{gameLoop(1600);updateTemp()})
 await page.click('#q')
 await page.click('#clickable-q-21')
 await page.waitForSelector('#upgrade-f-11')
 assert(await page.evaluate(()=>player.f.points.gte(1)&&hasUpgrade('q',21)&&rankOf('m',11)>0))
 await page.click('#upgrade-f-11')
 await page.waitForSelector('#upgrade-f-12')
 console.log('Single ranks, sequential tools, rebuilds, bulk factors, log and first cut passed')
 await page.evaluate(()=>{
  save();options.autosave=false
  const key=getModID(),data=JSON.parse(decodeURIComponent(escape(atob(localStorage[key]))))
  data.version=3;data.survey={sea:0,count:0,seconds:900,elapsed:900}
  localStorage[key]=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
 })
 await page.reload()
 await page.waitForSelector('#q')
 assert(await page.evaluate(()=>player.survey.work>=750&&player.survey.work<850))
 console.log('Half-grown v3 Quartz retained its progress')
 for(let i=0;i<4;i++){
  await page.click('#clickable-tree-tab-'+(11+i))
  assert(await page.evaluate(i=>player.tab==='journal'&&player.subtabs.journal.mainTabs===fieldTabs[i],i))
  await page.waitForFunction(()=>[...document.images].every(img=>!img.classList.contains('emblem')||img.naturalWidth>0))
  await snap('home'+i)
 }
 await page.keyboard.press('a')
 assert(await page.evaluate(()=>player.subtabs.journal.mainTabs==='Achievements'))
 await page.keyboard.press('p')
 await page.click('#clickable-journal-21')
 await page.waitForSelector('#clickable-wheel-11')
 await page.evaluate(()=>{gameLoop(1800);updateTemp()})
 await page.evaluate(()=>{if(!hasPort('a'))openPort()})
 await page.click('#a')
 await page.click('#clickable-a-11')
 await snap('story')
 await page.click('#clickable-a-42')
 const beforeAway=await page.evaluate(()=>player.q.total.toNumber())
 await page.evaluate(()=>{save();options.autosave=false;const key=getModID(),data=JSON.parse(decodeURIComponent(escape(atob(localStorage[key]))));data.time-=90000;localStorage[key]=btoa(unescape(encodeURIComponent(JSON.stringify(data))))})
 await page.reload()
 await page.waitForFunction(previous=>player.q.total.gt(previous+70),beforeAway)
 assert(await page.evaluate(()=>hasUpgrade('q',11)))
 console.log('Reload and offline credit passed')
 await page.evaluate(()=>{for(let j=0;j<40&&found()<24;j++){gameLoop(36000);updateTemp()}
  if(found()<24)throw Error('Brine never opened')
  gameLoop(3600);updateTemp()})
 const savedFinds=await page.evaluate(()=>{
  save();options.autosave=false
  const key=getModID(),data=JSON.parse(decodeURIComponent(escape(atob(localStorage[key]))))
  data.version=4;delete data.x;delete data.subtabs.x;delete data.e;delete data.subtabs.e;delete data.g.volume
  localStorage[key]=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
  return found()
 })
 await page.reload()
 await page.waitForSelector('#e')
 assert(await page.evaluate(n=>found()>=n&&player.e.plates.eq(0)&&player.g.volume===2,savedFinds))
 await page.click('#x')
 await page.waitForSelector('#clickable-x-11')
 await page.evaluate(()=>gameLoop(60))
 await page.click('#clickable-x-11')
 for(let j=0;j<4;j++)await page.locator('[id^="clickable-x-25"]').filter({hasText:'Pulse'}).first().click()
 assert(await page.evaluate(()=>X().chain===4&&X().level[0]===1))
 await snap('rings')
 await page.click('#z')
 await page.waitForSelector('.tile')
 await snap('cable')
 await page.locator('.tile').nth(0).click()
 await page.locator('.tile').nth(4).click()
 await page.waitForFunction(()=>player.z.boards===1)
 await page.evaluate(()=>{gameLoop(3600);updateTemp()})
 assert(await page.evaluate(()=>player.b.points.gte(180)))
 await page.click('#e')
 await page.click('#clickable-e-11')
 await page.click('#buyable-e-11')
 assert(await page.evaluate(()=>engineLevel(11).gt(1)))
 await page.evaluate(()=>{gameLoop(3600);updateTemp()})
 await page.click('#buyable-e-12')
 await page.evaluate(()=>{gameLoop(18000);updateTemp()})
 await page.click('#clickable-e-12')
 assert(await page.evaluate(()=>tideRoute(true).gt(1)&&tideRoute(false).eq(1)))
 await snap('engine')
 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>!tmp.other.splitScreen)
 await snap('engine-phone')
 assert(await page.locator('[id^="buyable-e-"],[id^="clickable-e-"]').evaluateAll(items=>items.length===5&&items.every(el=>el.getBoundingClientRect().left>=0&&el.getBoundingClientRect().right<=innerWidth)))
 await page.setViewportSize({width:1280,height:860})
 await page.waitForFunction(()=>tmp.other.splitScreen)
 page.once('dialog',d=>d.dismiss())
 await page.click('#clickable-e-21')
 assert(await page.evaluate(()=>engineLevel(12).gt(0)))
 page.once('dialog',d=>d.accept())
 await page.click('#clickable-e-21')
 await page.waitForFunction(()=>hasMilestone('e',1))
 assert(await page.evaluate(()=>player.e.plates.gte(5)&&engineLevel(11).eq(0)&&engineLevel(12).eq(0)&&hasUpgrade('q',11)))
 await page.evaluate(()=>{player.e.auto=true;player.e.fit=true})
 await page.waitForFunction(()=>engineLevel(11).gt(0))
 await page.evaluate(()=>{gameLoop(3600);updateTemp()})
 await page.waitForFunction(()=>hasUpgrade('e',12))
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
 await page.click('#clickable-g-23')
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
 await page.waitForFunction(()=>player.g.pours===1 && player.g.sound && player.g.volume===3 && player.e.auto && hasUpgrade('e',12))
 console.log('Bell waveform, mobile controls and saved instrument state passed')
 const legacy=await page.evaluate(()=>{
  save();options.autosave=false
  const key=getModID(),data=JSON.parse(decodeURIComponent(escape(atob(localStorage[key]))))
  data.version=7
  for(const id of ['m','z']){delete data[id];delete data.subtabs[id];delete data.infoboxes[id]}
  localStorage[key]=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
  return [found(),player.e.plates.toString()]
 })
 await page.reload()
 await page.waitForFunction(()=>player.version===8)
 assert(await page.evaluate(([n,p])=>found()>=n&&player.e.plates.eq(p)&&hasPort('e')&&works().keels===2,legacy))
 console.log('Legacy v7 production, crystals and plates retained')
 console.log('Mobile width',await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]))
 const run=await browser.newPage()
 run.on('pageerror',e=>errors.push(e.message))
 await run.goto(url)
 await run.waitForSelector('#q')
 await run.setViewportSize({width:390,height:844})
 await run.waitForFunction(()=>!tmp.other.splitScreen)
 await run.evaluate(()=>showTab('none'))
 assert.equal(await run.locator("#dock").count(),0)
 await run.screenshot({path:'captures/home-phone.png'})
 await run.setViewportSize({width:1280,height:860})
 await run.waitForFunction(()=>tmp.other.splitScreen)
 await run.click('#q')
 console.log('Expedition',await run.evaluate(fs.readFileSync('tests/route.js','utf8')+';expedition()'))
 // Reconstruct the version-one save shape from a legitimately completed first voyage.
 await run.evaluate(()=>{
  save()
  const key=getModID(), data=JSON.parse(decodeURIComponent(escape(atob(localStorage[key]))))
  delete data.survey
  data.version=1
  data.keepGoing=true
  for(const id of ['e','b','h','r','c','t','d','wake','choir','haven','journal','wheel']){
   delete data[id];delete data.subtabs[id];delete data.infoboxes[id]
  }
  localStorage[key]=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
  options.autosave=false
 })
 await run.reload()
 await run.waitForSelector('#t')
 assert(await run.evaluate(()=>firstVoyage()&&!tmp.gameEnded&&!player.keepGoing&&player.a.achievements.length===98&&VERSION.num===8))
 console.log('Completed v1 save shape upgraded to v8')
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
 await run.waitForSelector('#wake')
 await run.keyboard.press('a')
 await run.click('#clickable-journal-31')
 assert(await run.evaluate(()=>player.journal.album===0&&player.journal.page===11))
 await run.click('#clickable-journal-32')
 assert(await run.evaluate(()=>player.journal.album===1&&player.journal.page===0))
 await run.click('#wake')
 await run.waitForFunction(()=>document.querySelector('.survey img')?.naturalWidth>0)
 await run.screenshot({path:'captures/wake.png'})
 await run.evaluate(()=>{
  save()
  const key=getModID(), data=JSON.parse(decodeURIComponent(escape(atob(localStorage[key]))))
  data.version=2;delete data.survey;data.tab='t'
  for(const id of ['wake','choir','haven','journal','wheel']){
   delete data[id];delete data.subtabs[id];delete data.infoboxes[id]
  }
  localStorage[key]=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
  options.autosave=false
 })
 await run.reload()
 await run.waitForSelector('#wake')
 assert(await run.evaluate(()=>atSea()===8&&player.survey.sea===1&&!isEndgame()))
 console.log('Completed v2 save upgraded to Wake')
 const result=await run.evaluate(fs.readFileSync('tests/route.js','utf8')+';seven(false)')
 console.log('Route hours',result.elapsed)
 console.log("Orrery hours",await run.evaluate(fs.readFileSync("tests/route.js","utf8")+";orbitRoute()"))
 assert(result.elapsed>0&&Number.isFinite(result.elapsed))
 await run.click('#x')
 await run.getByText('Outer',{exact:true}).last().click()
 await run.screenshot({path:'captures/outer.png'})
 await run.getByText('Crew',{exact:true}).last().click()
 await run.screenshot({path:'captures/pilot.png'})
 await run.setViewportSize({width:390,height:844})
 await run.waitForFunction(()=>!tmp.other.splitScreen)
 await run.screenshot({path:'captures/pilot-phone.png'})
 assert(await run.locator('#dock button').evaluateAll(list=>list.length===4&&list.every(el=>el.getBoundingClientRect().left>=0&&el.getBoundingClientRect().right<=innerWidth)))
 await run.setViewportSize({width:1280,height:860})
 await run.waitForFunction(()=>tmp.other.splitScreen)
 await run.click('#haven')
 await run.screenshot({path:'captures/haven.png'})
 await run.click('.haven.reset')
 await run.waitForFunction(()=>tmp.gameEnded)
 await run.screenshot({path:'captures/end.png'})
 // Load a gallery-sized batch at a time. Report exactly which asset failed.
 const decoded=await run.evaluate(async()=>{
  const retries=[]
  let count=0
  for(let i=0;i<672;i+=8){
   await Promise.all(Array.from({length:8},async(_,j)=>{
    const path=crystal(i+j)
    for(let attempt=0;attempt<3;attempt++){
     const image=new Image()
     image.src=path+(attempt?'?retry='+attempt:'')
     try{
      await image.decode()
      if(image.naturalWidth!==80||image.naturalHeight!==80)throw Error(path)
      count++;return
     }catch{
      if(attempt===2)throw Error('Cannot decode '+path)
      retries.push(path)
     }
    }
   }))
  }
  return {count,retries}
 })
 assert.equal(decoded.count,672)
 console.log('Image retries',decoded.retries)
 assert.deepEqual(errors,[])
 console.log('All 672 crystal illustrations decoded. No uncaught errors.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
