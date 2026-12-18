const $=q=>document.querySelector(q),key='prism-drift-echo';
let s=fresh(),tab=0,page=0,chosen=0,toastTimer,away=0,storeOK=true;
function msg(t){$('#toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',4000)}
const fmt=n=>Math.floor(n).toLocaleString('en-US'),clock=n=>n>=3600?Math.floor(n/3600)+'h '+Math.floor(n/60%60)+'m':Math.floor(n/60)+'m '+Math.floor(n%60)+'s';
function button(id,t,cl='',off=false,attrs=''){
 return '<button data-act="'+id+'" class="'+cl+'" '+(off?'disabled':'')+' '+attrs+'>'+t+'</button>'
}
const prefs=['large','read','contrast']
const prefNames=['Large text','Plain font','High contrast']
function setPref(name,on){
 document.body.classList.toggle(name,on)
 try{localStorage.setItem(key+'-'+name,on?'1':'0')}catch{}
 needCanvasUpdate=true
}
function preferences(){
 return prefs.map((k,j)=>button('pref-'+j,prefNames[j],'',false,'aria-pressed="'+document.body.classList.contains(k)+'"')).join('')
}
function mapPanel(){
 const z=zone(s),done=s.finish?8:s.i%8
 const spots=zones.map(([name],j)=>{
  const past=s.finish||j<z,here=!s.finish&&j===z
  const label='Region '+(j+1)+', '+name+(past?', complete':here?', current':', locked')+'. View details'
  return button('region-'+j,icon(j*8)+(past?'✓':'')+(j+1),j>z?'future':'',false,'aria-label="'+label+'" title="'+label+'" '+(here?'aria-current="step"':''))
 }).join('')
 return '<h2 class="row">Region atlas <small>'+player.atlas.milestones.length+' of 12 complete</small></h2><div class="row"><b>'+zones[z][0]+'</b><span>'+done+' / 8</span></div><div class="progress" aria-hidden="true">'+Array.from({length:8},(_,i)=>'<span class="'+(i<done?'full':i===done?'next':'')+'"></span>').join('')+'</div><div class="places">'+spots+'</div><small class="mapInfo">Select a region to see its crystals and unlocks.</small>'
}
function pageFocus(){
 const dest=$('#workbench')
 dest.focus({preventScroll:true})
 if(window.innerWidth<=780)dest.scrollIntoView({block:'start'})
 else window.scrollTo(0,0)
}
function guideLink(id,label){return button('help-'+id,label,'help',false,'aria-haspopup="dialog"')}

const select=(id,labels,pick)=>'<div class="tabs">'+labels.map((x,j)=>button(id+'-'+j,x,j===pick?'on':'',false,'aria-pressed="'+(j===pick)+'"')).join('')+'</div>';
const box=(title,content)=>'<section class="panel"><h2 class="row">'+title+'</h2><div class="pad">'+content+'</div></section>';
const icon=(i,wide=false)=>'<img alt="" src="'+art(i,wide)+'">';
const show=f=>f.replace(/\d+/g,n=>'<sub>'+n+'</sub>');
const perks=['Autobuy starts after Quartz.','Choose an upgrade priority.','Auto-mix unlocks. Seed recovers up to 18% from uneven feeds.','Prism gains 1.8% per Lens level. Lattices grow to 4 × 4.','A perfect mix gives 45% more insight for this specimen.','Balanced tracks the preferred catalyst automatically. Output grants +12% growth.','Study grants +55% insight.','Solve two phases for another 18% growth. Some boards flip diagonally.','Flux converts unspent insight to a growth bonus up to 28%.','Exact ratios boost growth by another 22%.','Reach level 8 on every tool for +27% growth.','The preferred catalyst grants another 25% growth.'];
function lab(){
 let m=mineral(s),i=s.i,z=zone(s),r=stats(s),e=efficiency(s),p=s.stock/goal(s),f=feeds(s),need=m.atoms.map((a,j)=>f[j]/a[1]),lim=m.atoms.filter((a,j)=>need[j]===Math.min(...need)).map(a=>a[0]).join(', ');
 return `<div class="grid"><div class="stack">
 <section class="panel"><h2 class="row"><span>${zones[z][0]}</span><small>REGION ${z+1} / 12</small></h2>
 <div class="hero">${icon(i,true)}<div class="tag">${zones[z][1]} · ${1+i%8}/8</div></div>
 <div class="pad"><div class="row"><strong>${m.name} <b>${show(m.formula)}</b></strong><b>+${r.rate.toFixed(2)} /s</b></div>
 <div class="row"><span>${fmt(s.stock)} / ${fmt(goal(s))} units</span><span class="gold">${phases[stage(s)]} · ${(100*p).toFixed(1)}%</span></div>
 <div class="bar" role="progressbar" aria-label="Growth" aria-valuenow="${Math.floor(100*p)}"><i style="width:${100*p}%"></i></div>
 <div class="row sub"><span>Next · ${catalog[i+1]?.name||'Sky restored'}</span><span>~${clock((goal(s)-s.stock)/r.rate)} at this rate</span></div>
 ${button('pulse','Pulse · 2× for 2 min · '+Math.floor(s.bank)+'/4'+(s.boost?' · '+clock(s.boost)+' left':''),'mint',!tmp.lab.clickables[11].canClick)}
 </div></section>
 ${box('Element feeds <b>'+Math.round(e*100)+'% yield</b>',`<div class="tabs">${m.atoms.map(([a,n],j)=>button('feed-'+j,'<strong>'+a+'</strong> × '+f[j]+'<small>Target '+n+'</small>',f[j]===n?'on':'',false,'aria-label="'+a+' × '+f[j]+', target '+n+'. Add one part"')).join('')}</div>
 <p>${e>.999?'<b>✓ Balanced.</b> All feeds run out together.':'<b>'+lim+'</b> runs out first. Match the targets above.'}</p>
 <div class="row">${button('clear','Reset feeds')}${z>=2?button('align','Match ratio','hot'):guideLink(1,'Feed help')}</div>`)}
 </div><div class="stack">
 ${box('Lab upgrades <b>+'+r.insight.toFixed(1)+' insight/s</b>', ['Collector','Reactor','Lens'].map((name,j)=>button('buy-'+j,icon([1,4,6][j])+'<span>'+name+' <em>Lv. '+s.levels[j]+'</em><small>'+['+19% base growth','Up to +11% growth by yield','+35% base insight'][j]+'</small></span><span class="gold">'+(s.levels[j]===22?'MAX':fmt(price(s,j))+'<br>insight')+'</span>','buy',!tmp.lab.buyables[toolIDs[j]].canBuy)).join('')+
 (hasMilestone('lab',0)?'<div>Purchasing</div>'+select('auto',z>=2?['Manual','Autobuy','Auto-mix']:['Manual','Autobuy'],s.auto):'<small>Complete Quartz to unlock automatic purchases.</small>')+
 (z?'<div>Upgrade priority</div>'+select('policy',['Balanced','Output','Study'],s.policy):'')+
 (s.auto===2?'<small>Automatic mixing costs 19% growth.</small>':s.auto?'<small>Autobuy spends insight as tools become affordable.</small>':'<small>Spend insight on tools to speed up growth or earn more insight.</small>'))}
 ${box('Catalysts <span class="lilac">'+(i<2?'Locked':modes[fit(s)]+' favored')+'</span>',i<2?'Complete Periclase to unlock three catalysts.':select('mode',modes,s.mode)+'<small>Match the phase for ×1.38 growth. Flux also adds 60% insight.</small>')}
 ${box('Region rules','<b>'+perks[z]+'</b>'+button('tab-1','Play puzzles')+'<small>Every 8 specimens, tools and insight reset. Keep medals, pulses and regional bonuses.</small>')}
 </div></div>`
}
function puzzles(){
 let w=width(s),pat=pattern(s),win=s.solve.includes(board(s)),t=trial(s),ok=charge(s)===0&&sum(s.ions)===t[3];
 return '<div class="grid">'+box('Crystal lattice <b>'+phases[stage(s)]+'</b>',
 '<p>Light every dark site. A tap flips itself and its '+(zone(s)>=7&&board(s)%2?'diagonal':'horizontal and vertical')+' neighbors.</p><div role="group" aria-label="Crystal lattice. Arrow keys move between squares." class="board" style="grid-template-columns:repeat('+w+',1fr)">'+Array.from({length:w*w},(_,j)=>button('tile-'+j,pat>>j&1?'○':'✦',pat>>j&1?'':'mint',win,'aria-label="Row '+(Math.floor(j/w)+1)+', column '+(j%w+1)+', '+(pat>>j&1?'dark':'lit')+'" aria-pressed="'+(!(pat>>j&1))+'"')).join('')+'</div>'+
 (win?'<b>✓ Stable! New board next phase.</b>':button('restart','Restart lattice'))+'<small>Each solved phase adds 5.5% growth to this specimen and ½ pulse. Solved '+solved(s)+'/4.</small>')+
 box('Charge balance <b>Trial '+(s.trials+1)+'</b>','<p>Build a neutral group of exactly <b>'+t[3]+' ions</b>. Each tile shows its charge and count. Tap to cycle from 1 to 6.</p><div class="tabs">'+s.ions.map((x,j)=>button('ion-'+j,'<strong>'+(j<2?'+':'')+t[j]+'</strong><br>× '+x)).join('')+'</div><div class="row"><span>Count '+sum(s.ions)+' / '+t[3]+'</span><span>Net charge '+charge(s)+'</span></div>'+button('submit','Bind ions · +1 pulse & insight','mint',!ok)+'<small>Pulses also recharge every 30 minutes, up to four. Trials are optional and stay available between phases.</small>'+button('tab-0','← Back to lab'))+'</div>'
}
function gallery(){
 let n=s.i+Number(!!s.finish),a=catalog[chosen];
 return box('Achievements <b>'+s.marks.length+' / 96</b>',
 select('page',['01–24','25–48','49–72','73–96'],page)+
 '<div class="row"><span aria-live="polite">'+a.name+' · '+show(a.formula)+' · '+zones[Math.floor(chosen/8)][0]+'</span>'+button('claim','Claim all ('+(n-s.marks.length)+')','mint',!tmp.medals.clickables[11].canClick)+'</div>'+
 '<small>Finish a specimen to earn its medal. Each claimed medal adds 0.6% growth. Current bonus +'+(s.marks.length*.6).toFixed(1)+'%.</small><div class="tiles">'+catalog.slice(page*24,page*24+24).map((m,j)=>{let k=j+page*24;return button('show-'+k,m.name+icon(k)+'<small>'+show(m.formula)+'</small><i>'+(s.marks.includes(k)?'Claimed':hasAchievement('medals',11+10*Math.floor(k/8)+k%8)?'Ready':'Locked')+'</i>','tile '+(k<n?'done':'lock')+(k===chosen?' on':''))}).join('')+'</div>')
}
function atlas(){
 const count=specimenCount()
 return box('Region atlas <b>'+player.atlas.milestones.length+' / 12</b>','<p>Grow eight crystals to advance. Each region keeps the earlier bonuses. Your tools and insight reset when you move on.</p>'+button('tab-0','Back to lab')+zones.map(([name,group],j)=>{
  const got=Math.max(0,Math.min(8,count-j*8)),current=zone(s)===j&&!s.finish
  const state=got===8?'Complete':current?'Current':'Locked'
  return '<section id="area'+j+'" tabindex="-1" class="region '+(current?'current':'')+'"><h3>'+(j+1)+'. '+name+' · '+state+' ('+got+'/8)</h3><p>'+group+' · '+perks[j]+'</p><small>'+catalog.slice(j*8,j*8+8).map((m,k)=>(k<got?'✓ ':current&&k===got?'Growing ':'')+m.name).join(' • ')+'</small></section>'
 }).join(''))
}
function settings(){
 return '<div class="grid">'+'<div class="stack">'+box('Display',preferences()+guideLink(9,'Keyboard controls'))+box('Save options',button('save','Save now')+button('export','Export save file')+button('import','Import save file')+button('restore','Restore backup')+'<small>Autosave every 5 seconds. Use one tab per save. Export before changing browsers or moving the file.</small><p>Play time · '+clock(s.time)+'</p>')+'</div>'+
 box('Jukebox',button('music','Music · '+(s.music?'On':'Off'),s.music?'on':'')+button('fx','Effects · '+(s.fx?'On':'Off'),s.fx?'on':'')+select('track',songs,s.track)+button('quiet','Popups · '+(s.quiet?'Off':'On'))+'<small>Engine by Acamaeda. Inspired by Celestial Incremental. Mineral formulas are simplified for play.</small>')+'</div>'
}
function sync(el,html){
 let root=document.createElement('template');root.innerHTML=html;
 function patch(a,b){
 if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}
 if(a.nodeType===1&&b.nodeType===1){
 for(let attr of [...a.attributes])if(!b.hasAttribute(attr.name))a.removeAttribute(attr.name);
 for(let attr of b.attributes)if(a.getAttribute(attr.name)!==attr.value)a.setAttribute(attr.name,attr.value)
 }
 for(let j=0;j<b.childNodes.length;j++){
 let x=a.childNodes[j],y=b.childNodes[j];
 if(!x)a.append(y.cloneNode(true));else if(x.nodeName!==y.nodeName)x.replaceWith(y.cloneNode(true));else patch(x,y)
 }
 while(a.childNodes.length>b.childNodes.length)a.lastChild.remove()
 }
 patch(el,root.content)
}
function render(){
 if(!$('#view'))return;sync($('#map'),mapPanel());tab=routes.indexOf(player.tab);let focus=document.activeElement?.dataset?.act,n=s.i+Number(!!s.finish);
 $('#wallet').innerHTML='<div><small>Insight</small><b class="gold">'+fmt(s.xp)+'</b></div><div><small>Specimens</small><b>'+n+' / 96</b></div>';
 sync($('#view'),s.finish&&tab<2?box('All 96 crystals complete',icon(95,true).replace('<img','<img style="width:100%"')+'<strong>96 crystals · '+clock(s.finish)+'</strong>You finished Last Horizon. Keep this collection or try for a faster time.'+button('replay','Start a 30× remix · new boards & phases','mint')+'<small>Remix replaces this run. A backup is kept. Fastest remix · '+(s.best?clock(s.best):'—')+'</small>'):[lab,puzzles,gallery,atlas,settings,echoPanel][tab]());
 $('#status').textContent=storeOK?'Autosave on · Offline growth on':'Storage unavailable · Export your save';
 if(focus&&document.activeElement?.dataset?.act!==focus)document.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true})
}
function persist(){
 try{save();storeOK=true}catch{storeOK=false}
}
function packRun(){
 const {points,casts,upgrades,challenges,achievements}=receiver()
 return JSON.stringify({...s,echo:{points:points.toNumber(),casts,upgrades,challenges,achievements}})
}
function checkedRun(raw){
 const a=JSON.parse(raw)
 if(!valid(a)||a.run%1||a.bank>4||a.marks.some((k,j)=>k!==j||k>=a.i+Number(!!a.finish)))throw Error('Invalid save')
 const run=Object.fromEntries(Object.keys(fresh()).map(k=>[k,a[k]]))
 const e=a.echo
 if(e){
  if(![e.points,e.casts].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid returns')
  run.echo={points:new Decimal(e.points),casts:e.casts,
   upgrades:[11,12,13].filter(i=>e.upgrades.map(Number).includes(i)),
   achievements:[11,12].filter(i=>e.achievements.map(Number).includes(i)),
   challenges:{11:Number(e.challenges[11]===1),12:Number(e.challenges[12]===1)}}
 }
 return run
}
function replaceRun(run){
 // Rebuild layer data to avoid carrying future achievements into earlier saves.
 const base=getStartPlayer()
 for(const id of routes)Vue.set(player,id,base[id])
 if(run.echo){Object.assign(receiver(),run.echo);delete run.echo}
 scene=-1
 player.lab.run=run
 s=run
 player.timePlayed=s.time
 player.time=Date.now()
 player.keepGoing=false
 player.offTime=undefined
 tmp.gameEnded=false
 tab=page=chosen=0
 commitBalances()
 showTab('lab')
 updateTemp()
 gameLoop(Math.max(0,(player.time-s.stamp)/1000))
 updateTemp()
 persist()
 Vue.nextTick(render)
}
function restore(raw){
 try{
  let a=checkedRun(raw)
  if(!confirm('Replace this run and back it up?'))return
  localStorage.setItem(key+'backup',packRun())
  replaceRun(a)
  msg('Save loaded')
 }catch{msg('Could not restore. Check save file and storage.')}
}
setInterval(()=>{if(player?.tab==="echo"){const bar=$(".dial i");if(bar)bar.style.left=100*receiver().wave+"%"}},50)
function bootDrift(){
 updateLayers()
 let old=localStorage.getItem('prism-drift-1')
 if(!localStorage.getItem(key)){
  try{
   const prior=JSON.parse(decodeURIComponent(escape(atob(localStorage.getItem('prism-drift-tmt')))))
   const raw=JSON.stringify(prior.lab.run)
   checkedRun(raw)
   old=raw
  }catch{}
 }
 const migrating=!localStorage.getItem(key)&&!!old
 let initial
 if(migrating)initial=checkedRun(old)
 Vue.component('drift-page',{props:['layer'],template:'<div id="view"></div>',mounted(){
  tab=routes.indexOf(this.layer)
  if(tab===2){chosen=s.i;page=Math.floor(s.i/24)}
  render()
  Vue.nextTick(resizeCanvas)
 }})
 load()
 s=player.lab.run
 if(initial)replaceRun(initial)
 else{
  away=Math.max(0,player.offTime?.remain||0)
  player.offTime=undefined
  // Apply the absence through the official layer loop in one bounded pass.
  gameLoop(away)
  updateTemp()
 }
 $('#logo').src=art(0)
 $('#boot').hidden=true
 if(initial)msg('Your Prism Drift save moved to TMT. Original kept.')
 else if(away>60)msg('Welcome back · '+clock(away)+' away')
 persist()
 let previous=s.i,phase=stage(s),finished=s.finish
 setInterval(()=>{
  const changed=s.i!==previous||s.finish!==finished||stage(s)!==phase
  if(changed){
   if(!s.quiet)msg(s.finish?'Sky restored!':s.i>previous?catalog[previous].name+' complete · '+mineral(s).name+' unlocked':phases[stage(s)]+' · New lattice')
   if(s.fx)[7,12,16,19].forEach((n,j)=>note(n,.5,.04,'sine',j*.1))
   if(s.finish)persist()
  }
  previous=s.i;phase=stage(s);finished=s.finish
  if(changed){
   Vue.nextTick(resizeCanvas)
   if(!s.quiet&&records.some(([n])=>n===specimenCount()&&s.i!==previous))msg('Transmission recovered · open Echo to play')
  }
  if(player.tab==='lab'||player.tab==='echo'||changed)render()
  else if($('#wallet b'))$('#wallet b').textContent=fmt(s.xp)
 },500)
 Vue.nextTick(render)
 window.addEventListener('pagehide',persist)
 window.addEventListener('scroll',()=>{needCanvasUpdate=true},{passive:true})
}

$('#file').onchange=async e=>{let f=e.target.files[0];if(f&&f.size<100000)restore(await f.text());else msg('Invalid save');e.target.value=''}
document.addEventListener('click',e=>{
 let target=e.target.closest('button')
 if(!target)return
 if(target.classList.contains('treeNode')){Vue.nextTick(()=>{render();pageFocus();persist()});return}
 let id=target.dataset.act;if(!id)return;
 if(id.startsWith('help')){openGuide(id==='help'?[0,5,7,7,9,0][tab]:+id.split('-')[1]);return}
 if(id.startsWith('pref-')){
  let name=prefs[+id.split('-')[1]];setPref(name,!document.body.classList.contains(name));render();return
 }
 if(id.startsWith('region-')){
  const region=+id.split('-')[1]
  showTab('atlas')
  Vue.nextTick(()=>{render();let area=$('#area'+region);area.focus({preventScroll:true});area.scrollIntoView({block:'center'});persist()})
  return
 }
 if(!audio&&window.AudioContext)audio=new AudioContext();
 audio?.resume();let [k,x]=id.split('-'),j=Number(x);
 if(k==='tap')clickClickable('echo',j)
 else if(k==='coil')buyUpg('echo',j)
 else if(k==='trial')startChallenge('echo',j)
 else if(k==='scene'){scene=j;frame=0}
 else if(k==='skip'||k==='next'&&frame)scene=-1
 else if(k==='next')frame=1
 else if(k==='tab'){showTab(routes[j]);tab=j;if(j===2){chosen=s.i;page=Math.floor(chosen/24)}Vue.nextTick(pageFocus)}
 else if(k==='page'){page=j;chosen=j*24}
 else if(k==='show')chosen=j;
 else if(k==='track')s.track=j;
 else if(['fx','music','quiet'].includes(k))s[k]=!s[k];
 else if(k==='export'){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([packRun()],{type:'application/json'}));a.download='Prism-Drift-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 else if(k==='import')$('#file').click();
 else if(k==='restore'){try{restore(localStorage.getItem(key+'backup'))}catch{msg('No backup')}}
 else if(k==='replay'&&s.finish&&confirm('Start a fresh remix and back up this completed run?')){try{localStorage.setItem(key+'backup',packRun());replaceRun({...fresh(s.run+1,s.best),music:s.music,fx:s.fx,track:s.track,quiet:s.quiet})}catch{msg('Backup failed')}}
 else dispatchDrift(id);
 if(s.fx)note(k==='buy'?19:k==='tile'?j+5:12,.19,.035,'triangle');
 updateTemp();persist();Vue.nextTick(render);
 let feedback=''
 if(k==='feed'||k==='clear'||k==='align')feedback='Yield '+Math.round(efficiency(s)*100)+' percent'
 if(k==='ion')feedback=sum(s.ions)+' of '+trial(s)[3]+' ions, net charge '+charge(s)
 if(k==='tile'||k==='restart')feedback=s.solve.includes(board(s))?'Lattice solved':pattern(s).toString(2).split('1').length-1+' dark sites'
 if(k==='buy')feedback=['Collector','Reactor','Lens'][j]+' level '+s.levels[j]
 if(k==='claim')feedback=s.marks.length+' medals claimed'
 if(k==='submit')feedback='Bound. Trial '+(s.trials+1)
 if(k==='pulse')feedback='Double growth for '+clock(s.boost)
 if(feedback)$('#announce').textContent=feedback
 if(k==='save')msg(storeOK?'Saved locally':'Export to keep this run')
})

document.addEventListener('keydown',event=>{
 const tile=event.target.closest?.('.board button')
 if(!tile||event.altKey||event.ctrlKey||event.metaKey)return
 let idx=Number(tile.dataset.act.split('-')[1]),w=width(s)
 const step={ArrowUp:-w,ArrowDown:w,ArrowLeft:-1,ArrowRight:1}[event.key]
 if(!step)return
 event.preventDefault()
 if(step===-1&&idx%w===0||step===1&&idx%w===w-1)return
 document.querySelector('[data-act="tile-'+(idx+step)+'"]')?.focus()
})
if(typeof document.body.classList!=='undefined'){
 for(let name of prefs)try{if(localStorage.getItem(key+'-'+name)==='1')setPref(name,true)}catch{}
}
