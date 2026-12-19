// Orrery • X. Light is a run currency. Physical collections never reset here.
const orbitNames=['Foam','Amber','Violet']
const posts=['Output','Speed','Ascension','Command']
const routeNames=['First light','Recasting','Horizon','Broken horizon','Deep time','Unbound time','Slow tide','Tide tree','Confluence','Trials','Attacks','Minerals','Refinement','Elements','Tarot','Tarot trials','Blight','Singularity','Particles','Epsilon','Last light']
const rewindNames=['Ascend','Recast','Appoint','Horizon','Deep time','Bank slow tide','Confluence']
const X=()=>player.x
const light=n=>new Decimal(n)
const orbitCap=i=>5+i+2*X().asc[i]
const orbitCost=i=>light(12+18*i).mul(Decimal.pow(1.56,X().level[i])).ceil()
const sumOrbit=a=>a.reduce((s,n)=>s+n,0)
const crewDefaults=()=>({on:false,min:1,threshold:0,delay:0,guard:true,priority:1,age:0})
function orreryData(){
 return {unlocked:true,points:light(0),level:[0,0,0],asc:[0,0,0],post:[0,0,0,0],prisms:light(0),ip:light(0),ep:light(0),dew:light(0),knots:light(0),
  charge:0,generators:0,stars:0,gear:0,breach:false,deep:0,unbound:false,slow:false,branches:0,stage:0,
  test:0,cleared:0,master:0,code:0,steps:0,solved:false,echo:'',secret:false,record:0,
  focus:0,crew:Array.from({length:7},crewDefaults),postChoice:0,shop:false,seen:['','','',''],dock:0,
  lens:false,relay:false,pilotGear:false,chain:0,beat:0,action:0,marks:0,attack:0,ore:0,alloy:0,element:0,card:0,rot:0,mass:0,particles:0,epsilon:0,
  note:'Wind each ring. At its limit, fold it into a stronger orbit.'}
}
function stageAt(n){return X().stage>=n}
function orbitOpen(){return hasPort('x')}
function orbitPower(){
 const x=X()
 return 1+x.stage*.025+x.knots.min(10).toNumber()*.03+x.action*.025
}
function playPulse(i){
 const x=X()
 if(i!==x.beat){x.chain=0;x.note='The echo broke. Start with the lit ring.';return}
 const seconds=(1+Math.min(9,++x.chain))*(x.action?2:1)
 x.beat=(i+1+Math.floor(Math.random()*2))%3
 const before=x.points
 x.points=x.points.add(orbitRate().mul(seconds)).min(capLight())
 x.note='Chain '+x.chain+' · +'+format(x.points.sub(before))+' light'
 if(x.chain%5===0)activeWork(x.action>=2?.25:.2)
 chime([0,4,7][i])
}
function orbitRate(){
 const x=X(),power=1+.12*x.post[3],boost=1+.25*x.post[2]*power
 let rate=light(.45).add(player.points.max(1).log10().min(10).mul(.055))
 for(let i=0;i<3;i++){
  if(x.test===1&&i===2)continue
  rate=rate.add(light(x.level[i]+1).mul([.35,.8,1.4][i]).mul(Decimal.pow(1+.35*boost,x.asc[i])))
 }
 rate=rate.mul(1+x.post[0]*.2*power).mul(1+x.post[1]*.15*power)
  .mul(x.prisms.add(1).pow(.55)).pow(1+x.prisms.add(1).log10().min(5).toNumber()*.035)
  .mul(1+(x.test===2?0:x.charge*.15)*(x.gear&2?1.2:1)).mul(1+.2*x.stars).mul(x.gear&1?1.2:1).mul(1+.2*x.deep).mul(orbitPower())
  .mul(x.branches&1?1.2:1).mul(x.secret?1.2:1).mul(x.solved?1.2:1)
 if(x.test)rate=rate.pow(x.test===3?.55:.75).mul(x.branches&4?1.2:1)
 if(x.slow)rate=rate.pow(.52).mul(x.dew.add(1).pow(.18))
 return rate.mul(x.lens?1.2:1).mul(x.card===1?1.2:1).mul(1+.1*x.mass)
}
const capLight=()=>X().breach?light('1e1000'):light(100000)
function wind(i){
 const x=X(),cost=orbitCost(i)
 if(!orbitOpen()||x.level[i]>=orbitCap(i)||x.points.lt(cost)||x.test===1&&i===2)return
 x.points=x.points.sub(cost);Vue.set(x.level,i,x.level[i]+1)
}
function orbitTick(dt){
 const x=X()
 x.dock=Math.max(x.dock,hasPort('a')?4:hasPort('g')?3:player.f.total.gte(1)?2:works().keels?1:0)
 if(!orbitOpen())return
 x.crew.forEach(c=>c.age+=dt)
 x.charge=Math.min(15,x.charge+dt*x.generators/240)
 x.points=x.points.add(orbitRate().mul(dt)).min(capLight())
 if(x.test!==2&&x.shop&&stageAt(1))for(let i=0;i<3;i++)wind(i)
}
function routeAdvance(n){
 const x=X()
 if(x.stage<n){x.stage=n;needCanvasUpdate=true;doPopup('achievement',routeNames[n]+' opened','Orrery',4,'#89e8df')}
}
function orbitGain(k,i=0){
 const x=X()
 switch(k){
  case 0:return light(x.asc[i]+1)
  case 1:return x.points.div(1200).sqrt().mul(x.branches&2?2:1).floor()
  case 2:return x.prisms.div(3).sqrt().mul(1+.1*x.post[3]).floor().min(100).min(10000-x.post[i])
  case 3:return x.points.div(25000).sqrt().mul(3).mul(x.unbound?3:1).mul(x.relay?2:1).floor()
  case 4:return x.unbound?x.points.div(300000).sqrt().floor():light(1)
  case 5:return x.points.div(3000).sqrt().mul(x.branches&1?2:1).floor()
  case 6:return x.points.div(500000).sqrt().floor()
 }
}
function orbitNeeds(k,i=0){
 const x=X(),normal=!x.slow&&!x.test
 return [
  [[x.level[i]>=orbitCap(i),'Level '+orbitCap(i)],[x.asc[i]<40,'Below 40 ascensions']],
  [[sumOrbit(x.asc)>0,'Ascend a ring'],[x.points.gte(1200),'1,200 light'],[normal,'Ordinary run']],
  [[x.post[i]<10000,'Post below maximum'],[x.prisms.gte(3),'3 prisms'],[normal,'Ordinary run']],
  [[sumOrbit(x.post)>=2,'2 appointments'],[x.points.gte(25000),'25,000 light'],[normal,'Ordinary run']],
  [[x.breach,'Break Horizon'],[x.gear===3,'Both Horizon upgrades'],[x.generators>0&&x.stars>0,'Generator and star'],[x.points.gte(300000),'300,000 light'],[normal,'Ordinary run']],
  [[x.slow,'Enter Slow tide'],[x.points.gte(3000),'3,000 light']],
  [[x.branches===7,'Three branches'],[x.points.gte(500000),'500,000 light'],[x.breach,'Break Horizon'],[normal,'Ordinary run'],[found()>=24,'24 crystals'],[x.solved&&x.secret,'Cipher and echo']]
 ][k]
}
function readyOrbit(k,i=0){return orbitOpen()&&orbitNeeds(k,i).every(a=>a[0])}
function clearOrbit(k){
 const x=X()
 x.points=light(0);x.chain=0;x.charge=0;x.level=[0,0,0]
 if(k!==1||x.deep<1)x.asc=[0,0,0]
 if(k>=2&&!(k===2&&x.deep>=2))x.prisms=light(0)
 if(k>=3&&!(k===3&&stageAt(8)))x.post=[0,0,0,0]
 if(k===4||k===6){
  x.ip=light(0);x.breach=x.deep>=2;x.record=0
  x.cleared=x.deep>=1?x.master&7:0
  if(x.deep<2){x.stars=0;x.generators=0;x.gear=0}
 }
 if(k===6)x.ep=light(0)
}
function resetScope(k){
 const x=X()
 if(!k)return 'Only this ring returns to level 0. Cap +2.'
 let parts=['light','levels','charge']
 if(k!==1||!x.deep)parts.push('ascensions')
 if(k>=2&&!(k===2&&x.deep>=2))parts.push('prisms')
 if(k>=3&&!(k===3&&stageAt(8)))parts.push('posts')
 if(k===4||k===6)parts.push(x.deep>=2?'IP and records':'IP, breach, records',x.deep<1?'trial clears':'',x.deep<2?'stars, gear, generators':'')
 if(k===6)parts.push('EP')
 return 'Clear '+parts.filter(Boolean).join(', ')+'. Keep everything else.'
}
function rewind(k,i=0,auto=false){
 const x=X()
 if(!readyOrbit(k,i))return false
 const gain=orbitGain(k,i),label=rewindNames[k]+' +'+formatWhole(gain)
 if(!auto&&k&&!confirm(label+' · '+resetScope(k)))return false
 if(!k){
  Vue.set(x.level,i,0);Vue.set(x.asc,i,x.asc[i]+1);routeAdvance(1)
 }else{
  clearOrbit(k)
  if(k===1)x.prisms=x.prisms.add(gain)
  if(k===2)Vue.set(x.post,i,Math.min(10000,x.post[i]+gain.toNumber()))
  if(k===3){x.ip=x.ip.add(gain);routeAdvance(2)}
  if(k===4){x.ep=x.ep.add(gain);x.deep++;routeAdvance(4)}
  if(k===5){x.dew=x.dew.add(gain);x.slow=false;routeAdvance(7)}
  if(k===6){x.knots=x.knots.add(gain);routeAdvance(8)}
 }
 x.crew[k].age=0;x.note=label+' · '+resetScope(k)
 if(!auto)chime(k+4)
 return true
}
const crewRanks=[1,2,3,4,7,8,10]
function orbitAuto(){
 const x=X()
 if(!orbitOpen()||x.test)return
 const danger=Object.keys(layers).some(l=>player[l]?.activeChallenge)
 for(const k of [6,5,4,3,2,1,0].sort((a,b)=>x.crew[b].priority-x.crew[a].priority)){
  const c=x.crew[k]
  if(k===3&&!x.pilotGear)continue
  if(!stageAt(crewRanks[k])||!c.on||c.age<c.delay||x.points.lt(c.threshold)||danger&&c.guard)continue
  for(const i of k===0?[0,1,2]:[k===2?x.postChoice:0]){
   if(readyOrbit(k,i)&&orbitGain(k,i).gte(c.min)&&rewind(k,i,true))return
  }
 }
}
const orbitTests=['','Blind arc','Silent gears','Crushed sky']
const testGoal=[0,2500,8000,20000]
function testRun(n){
 const x=X()
 if(x.test===n){
  if(x.points.gte(testGoal[n])){
   x.cleared|=1<<(n-1);x.master|=1<<(n-1);x.record++;if(n===1&&x.action===6&&x.card)x.marks++
   x.ip=x.ip.add(3);x.note='Mastered '+orbitTests[n]+' · +3 IP'
  }else x.note='Trial abandoned'
  x.test=0;clearOrbit(3)
 }else if(!x.test&&!x.slow&&stageAt(2)&&(n===1||n===2&&x.solved||n===3&&x.deep>=2)){
  if(!confirm('Begin '+orbitTests[n]+'? '+resetScope(3)))return
  clearOrbit(3);x.test=n
 }
}
function tune(i){
 const x=X()
 x.echo=(x.echo+i).slice(-3)
 if(x.echo==='012'&&!x.secret){x.secret=true;x.note='Echo discovered · +20% light'}
 x.code=(x.code*[1,2,1][i]+[3,0,10][i])%11
 if(++x.steps<=3&&x.code===8){x.solved=true;x.note='Beacon aligned · +20% light and Silent gears'}
 if(x.steps===3){x.steps=0;x.code=0}
}
// Outer stations have distinct interactions. Advancing spends the run, never the collection.
const stations=[
 ['Trials','Clear both instrument trials and stamp a plate.',()=>hasChallenge('g',11)&&hasChallenge('g',12)&&player.e.plates.gt(0),'Double pulse light'],
 ['Attacks','Break three hulls. Match the glowing shield with a ring.',()=>X().attack>=3,'+25% pulse growth'],
 ['Minerals','Collect 60 crystals and extract 6 ore.',()=>found()>=60&&X().ore>=6,'Keep the ore vein'],
 ['Refinement','Smelt three ingots using ore and Foundry glass.',()=>X().alloy>=3,'Unlock alloy tuning'],
 ['Elements','Tune the alloy to 7 using heat and cooling.',()=>X().element===7,'Unlock the deck'],
 ['Tarot','Light the Beacon and choose Sun or Moon.',()=>player.t.lit&&X().card>0,'Sun +20% light, Moon +20% signal'],
 ['Tarot trials','Win a Wake puzzle and replay Blind arc with a card.',()=>player.wake.wins>0&&X().marks>0,'Keep the chosen card'],
 ['Blight','Reach Night Orchard. Purge the infection with three pulses.',()=>player.survey.sea>=3&&X().rot===3,'Stabilize signal · +10%'],
 ['Singularity','Compress light three times and solve a Choir puzzle.',()=>X().mass>=3&&player.choir.wins>0,'Each held mass adds 10% light'],
 ['Particles','Reach Starless Sound. Split mass into 12 particles.',()=>player.survey.sea>=5&&X().particles>=12,'Unlock particle pairs'],
 ['Epsilon','Pair six particles of each sign and win a Haven puzzle.',()=>X().epsilon>=6&&player.haven.wins>0,'Open Homewater'],
 ['Last light','Reach 96 Homewater crystals. Finish Hungry crab.',()=>player.survey.sea>=6&&player.survey.count===96&&hasChallenge('haven',12),'Release the fleet']
]
function stationCost(){return light(100000).mul(Decimal.pow(1.46,X().action)).ceil()}
function stationReady(){
 const x=X()
 return stageAt(8)&&x.action<12&&!x.test&&!x.slow&&stations[x.action][2]()&&x.points.gte(stationCost())
}
function land(){
 if(!stationReady())return
 const x=X()
 x.points=light(0);x.charge=0;x.action++;routeAdvance(x.action+8)
 x.note='Relic '+x.action+' · '+stations[x.action-1][3];chime(12)
}
function orbitHeader(){
 const x=X()
 return '<div class="sky"><small>ORRERY &nbsp; '+(x.stage+1)+' / 21 · '+routeNames[x.stage]+'</small><h1>'+format(x.points)+' light</h1>+'+format(orbitRate())+'/s · '+(x.breach?'Unbound':'Cap 100,000')+' · ×'+format(orbitPower())+' dust<p>'+x.note+'</p>'+
 (x.test?'Trial · '+orbitTests[x.test]+' · '+formatWhole(testGoal[x.test])+' light · resets paused':x.slow?'Slow tide · Bank at 3,000 light':'')+'</div>'
}
const orbitButtons={}
function action(id,title,display,onClick,canClick=()=>true,unlocked=()=>true){
 orbitButtons[id]={title,display,onClick,canClick,unlocked}
}
for(let i=0;i<3;i++){
 action(251+i,orbitNames[i],()=>X().beat===i?'◆ Pulse':'◇',()=>playPulse(i))
 orbitButtons[251+i].style=()=>X().beat===i?{background:'#84efd3',color:'#071625'}:{background:'#20364d',color:'#d8ebfc'}
 action(11+i,orbitNames[i],()=>'<span class="orbitDial" style="--fill:'+Math.round(360*X().level[i]/orbitCap(i))+'deg;--rim:'+['#158873','#985519','#6147a8'][i]+'"><b>'+X().level[i]+'/'+orbitCap(i)+'</b></span>Rank '+X().asc[i]+'<br>'+(X().level[i]===orbitCap(i)?'Ready to ascend':formatWhole(orbitCost(i))+' light'),()=>wind(i),
 ()=>X().points.gte(orbitCost(i))&&X().level[i]<orbitCap(i)&&!(X().test===1&&i===2))
 action(261+i,'Buy max',()=>orbitNames[i],()=>{
  while(orbitOpen()&&X().level[i]<orbitCap(i)&&X().points.gte(orbitCost(i))&&!(X().test===1&&i===2))wind(i)
 },()=>X().level[i]<orbitCap(i)&&X().points.gte(orbitCost(i))&&!(X().test===1&&i===2),()=>stageAt(1))
 action(21+i,'Ascend',()=>orbitNames[i]+' · cap +2<br>Reset level, ×1.35 base',()=>rewind(0,i),()=>readyOrbit(0,i))
 action(71+i,['+3','×2','−1'][i],()=>orbitNames[i],()=>tune(i))
 const n=i+1
 action(81+i,orbitTests[n],()=> (X().test===n?X().points.gte(testGoal[n])?'Claim':'Abandon':'Enter')+' · '+testGoal[n]+'<br>'+['No Violet','No generators','Power ^0.55'][i]+'<br>'+((X().cleared>>i)&1?'Cleared':(X().master>>i)&1?'Mastered':'New')+' · +3 IP',
 ()=>testRun(n),()=>!X().slow&&(!X().test||X().test===n)&&(n!==2||X().solved),()=>n!==3||X().deep>=2)
}
function resetKey(id,k,i=0){
 action(id,k===2?posts[i]:rewindNames[k],()=> (k===2?'Rank '+X().post[i]+' · ':'')+'+'+formatWhole(orbitGain(k,i))+' '+['','prisms','ranks','IP','EP','dew','knots'][k]+'<br>'+orbitNeeds(k,i).filter(a=>!a[0]).map(a=>a[1]).join(' · '),
 ()=>rewind(k,i),()=>readyOrbit(k,i),()=>stageAt([0,1,1,1,3,6,7][k]))
}
resetKey(31,1);resetKey(32,3);resetKey(33,4)
for(let i=0;i<4;i++)resetKey([41,42,51,52][i],2,i)
for(const [id,field,title,bonus] of [[61,'generators','Dynamo','+charge'],[62,'stars','Chart star','+20% light']]){
 const price=()=>Decimal.pow(1.6,X()[field]).mul(2).ceil()
 action(id,title,()=>X()[field]+' / 30 · '+bonus+'<br>'+(X()[field]===30?'Complete':formatWhole(price())+' IP'),
  ()=>{X().ip=X().ip.sub(price());X()[field]++},()=>X().ip.gte(price())&&X()[field]<30)
}
for(let i=0;i<2;i++)action(63+i,['Lens','Bridge'][i],()=>X().gear&(1<<i)?'Fitted':['1 IP · ×1.2 light','2 IP · ×1.2 charge'][i],
 ()=>{X().ip=X().ip.sub(i+1);X().gear|=1<<i},()=>!(X().gear&(1<<i))&&X().ip.gte(i+1)&&(!i||(X().gear&1)&&hasAchievement('x',11)))
action(93,'Horizon pilot',()=>X().pilotGear?'Installed':'3 IP · unlock auto Horizon',()=>{X().ip=X().ip.sub(3);X().pilotGear=true},()=>!X().pilotGear&&X().ip.gte(3),()=>stageAt(4))
action(91,'Break Horizon',()=>X().breach?'Light uncapped':'Both arc trials · 100k light',()=>{X().breach=true;routeAdvance(3)},()=>!X().breach&&(X().cleared&3)===3&&X().points.gte(1e5)&&!X().test)
action(92,'Unbind time',()=>X().unbound?'IP ×3 · EP scales':'2 EP + Crushed sky',()=>{X().ep=X().ep.sub(2);X().unbound=true;routeAdvance(5)},()=>!X().unbound&&X().ep.gte(2)&&(X().cleared&4))
action(94,'Time lens',()=>X().lens?'Fitted · ×1.2 light':'1 EP · ×1.2 light',()=>{X().ep=X().ep.sub(1);X().lens=true},()=>!X().lens&&X().ep.gte(1),()=>X().unbound)
action(95,'Star relay',()=>X().relay?'Fitted · ×2 IP':'2 EP · ×2 IP',()=>{X().ep=X().ep.sub(2);X().relay=true},()=>!X().relay&&X().ep.gte(2),()=>X().unbound)
action(101,'Slow tide',()=>X().slow?'Abandon · no dew':'Begin · power ^0.52',()=>{if(confirm('Clear light, rings, prisms and posts. Keep higher currencies.')){clearOrbit(3);X().slow=!X().slow;routeAdvance(6)}},()=>!X().test)
resetKey(102,5);resetKey(103,6)
for(let i=0;i<3;i++)action(111+i,['Roots','Crown','Lantern'][i],()=>X().branches&(1<<i)?'Rooted':['2 dew · ×1.2 light, ×2 dew','2 dew · double prisms','5 dew · +20% trial light + crew'][i],
 ()=>{X().dew=X().dew.sub(i===2?5:2);X().branches|=1<<i},()=>!(X().branches&(1<<i))&&X().dew.gte(i===2?5:2)&&(i!==2||(X().branches&3)===3))
const currentCrew=()=>X().crew[X().focus]
function cycleCrew(field,values){
 const c=currentCrew()
 c[field]=values[(values.indexOf(c[field])+1)%values.length]
}
action(153,'Assist cipher',()=>X().solved?'Verified':'Show the next move',()=>X().note='Try −1, ×2, −1 from zero.',()=>!X().solved,()=>stageAt(2))
action(121,'Ring buying',()=>X().shop?'Auto':'Manual',()=>X().shop=!X().shop)
action(122,'Select reset',()=>rewindNames[X().focus],()=>{X().focus=(X().focus+1)%crewRanks.filter(stageAt).length})
action(123,'Pilot',()=>currentCrew().on?'Enabled':'Disabled',()=>currentCrew().on=!currentCrew().on)
;[['min','Min reward',[1,2,3,5,10]],['threshold','Min light',[0,100,1200,25000,100000,500000]],['delay','Interval (s)',[0,10,60,300,900]],['priority','Priority',[1,2,3,4,5]]].forEach(([field,title,values],i)=>action([131,132,141,142][i],title,()=>String(currentCrew()[field]),()=>cycleCrew(field,values)))
action(151,'Other trials',()=>currentCrew().guard?'Pause':'Allow',()=>currentCrew().guard=!currentCrew().guard)
action(152,'Auto post',()=>posts[X().postChoice],()=>X().postChoice=(X().postChoice+1)%4)
action(161,'Claim relic',()=>formatWhole(stationCost())+' light · empties light and charge',land,stationReady,()=>X().action<12)
function stationKey(id,a,title,detail,fn,ok=()=>true){action(id,title,detail,fn,()=>!X().test&&!X().slow&&!!ok(),()=>X().action===a)}
for(let i=0;i<3;i++)stationKey(171+i,1,orbitNames[i],()=>X().attack+' / 3 · 1k light',()=>{const x=X();x.points=x.points.sub(1000);x.attack=i===[1,0,2][x.attack]?x.attack+1:0;activeWork(1)},()=>X().points.gte(1000)&&X().attack<3)
stationKey(181,2,'Extract',()=>X().ore+' ore · 50 brine',()=>{player.b.points=player.b.points.sub(50);X().ore+=2},()=>player.b.points.gte(50))
stationKey(182,3,'Smelt',()=>X().alloy+' ingots · 2 ore + 30 glass',()=>{X().ore-=2;X().alloy++;player.h.points=player.h.points.sub(30)},()=>X().ore>=2&&player.h.points.gte(30))
for(let i=0;i<2;i++){
 stationKey(191+i,4,i?'Cool −2':'Heat +3',()=>X().element+' / 7',()=>X().element=(X().element+(i?9:3))%11)
 stationKey(201+i,5,i?'Moon':'Sun',()=>i?'×1.2 signal':'×1.2 light',()=>X().card=i+1)
}
stationKey(211,7,'Purge',()=>X().rot+' / 3 · 1,000 brine',()=>{player.b.points=player.b.points.sub(1000);X().rot++},()=>player.b.points.gte(1000)&&X().rot<3)
stationKey(221,8,'Compress',()=>X().mass+' / 3 · halve light',()=>{X().points=X().points.div(2);X().mass++},()=>X().points.gte(1e5)&&X().mass<3)
stationKey(231,9,'Split',()=>X().particles+' particles · consume one mass',()=>{X().mass--;X().particles+=4},()=>X().mass>0)
stationKey(241,10,'Pair',()=>X().epsilon+' / 6 · consume two particles',()=>{X().particles-=2;X().epsilon++},()=>X().particles>=2)
const xline=f=>['display-text',f],xkeys=(...rows)=>['clickables',rows]
function routeHint(){
 const x=X()
 if(x.test)return 'Return to Trials at the target to claim. Ring buying stays available except in Silent gears.'
 if(x.slow)return 'Bank 3,000+ light in Tide for dew. Larger runs yield more.'
 if(!x.stage)return 'Spend light on a ring. Fill it to ascend. Follow the lit pulse for light.'
 if(x.stage===1)return 'Recast at 1,200 light. Appoint at 3 prisms. Earn two ranks, then cross Horizon.'
 if(!x.breach)return 'Trials → solve the cipher and clear Blind arc and Silent gears. Break the cap at 100,000.'
 if(!x.unbound)return x.deep<2?'Fit both lenses, a dynamo and a star in Horizon. Deep time twice.':'Clear Crushed sky and unbind time in Horizon.'
 if(x.branches!==7)return 'Tide → enter Slow tide, bank dew and grow all three branches.'
 return stageAt(8)?'Explore the Outer route.':'Confluence requires 24 finds and the echo. Try the three cipher keys from left to right.'
}
function outerText(){
 const x=X(),s=stations[x.action]
 if(!s)return 'The fleet is free. Sail from Haven.'
 return '<div class="sky"><small>RELIC '+(x.action+1)+' / 12</small><h2>'+s[0]+'</h2><p>'+(s[2]()?'✓ ':'◇ ')+s[1]+'</p>'+s[3]+(x.action===1?' · Shield '+(orbitNames[[1,0,2][x.attack]]||'broken'):'')+(x.action===6?' · Replay in Trials':'')+'<progress max="1" value="'+x.points.div(stationCost()).min(1).toNumber()+'"></progress></div>'
}
addLayer('x',{
 name:'Orrery',symbol:'X',color:'#ffce83',row:0,position:2,branches:['q'],type:'none',resource:'light',
 layerShown:orbitOpen,startData:orreryData,doReset(){},update:orbitTick,automate:orbitAuto,clickables:orbitButtons,
 achievements:{
  11:{name:'First orbit',done:()=>stageAt(1),tooltip:'Ascend one ring. Unlock Bridge.'},
  12:{name:'Signal',done:()=>X().solved,tooltip:'Align the cipher for Silent gears.'},
  13:{name:'The echo',done:()=>X().secret,tooltip:'Find the echo for Confluence.'}
 },
 tabFormat:{
  Rings:{content:[xline(orbitHeader),xline(routeHint),xkeys(25),xline(()=>'Follow ◆ for light · Five hits add 0.2% crystal growth'),xkeys(1,26,2),xline(()=>formatWhole(X().prisms)+' prisms · '+sumOrbit(X().post)+' appointments'),xkeys(3),xline(()=>stageAt(1)?'Recast resets light and rings for prism power. Horizon also clears prisms and appointments. Preview before confirming.':'')]},
  Posts:{unlocked:()=>stageAt(1),content:[xline(orbitHeader),xline(()=>formatWhole(X().prisms)+' prisms · +20% output, +15% speed, stronger ascensions or +12% post power per rank. Appoint resets the run and prisms.'),xkeys(4,5)]},
  Horizon:{unlocked:()=>stageAt(2),content:[xline(orbitHeader),xline(routeHint),xline(()=>formatWhole(X().ip)+' IP · '+formatWhole(X().ep)+' EP · '+X().deep+' deep resets · '+format(X().charge)+' charge'),['row',[['clickable',61],['clickable',62]]],['row',[['clickable',63],['clickable',64]]],['row',[['clickable',91],['clickable',92],['clickable',93]]],['row',[['clickable',94],['clickable',95]]],xline(()=>'Deep resets preserve ascensions on recast after one, prisms on appointment after two. Second deep reset keeps arc clears. Third keeps hardware.')]},
  Trials:{unlocked:()=>stageAt(2),content:[xline(orbitHeader),xline(()=>'Beacon cipher · Reach 8 in three moves, wrapping at 11. '+X().code+' · '+X().steps+'/3 '+(X().solved?'✓ Solved':'')+'<br>Echo hint · Sweep the spectrum in order.'),xkeys(7),['clickable',153],xline(()=>'Trial entry and exit clear light, rings, prisms and posts. Build on Rings. Silent gears needs the cipher. Crushed sky needs two deep resets.'),xkeys(8)]},
  Tide:{unlocked:()=>X().unbound,content:[xline(orbitHeader),xline(()=>formatWhole(X().dew)+' dew · '+formatWhole(X().knots)+' knots · Roots and Crown open Lantern. Knots boost light and dust. Confluence preserves posts on Horizon.'),xkeys(10,11)]},
  Outer:{unlocked:()=>stageAt(8),content:[xline(orbitHeader),xline(outerText),['clickables',()=>X().action<12?[[0,17,18,18,19,20,0,21,22,23,24,0][X().action],16]:[]]]},
  Crew:{unlocked:()=>stageAt(1),content:[xline(()=>'<h2>'+rewindNames[X().focus]+' pilot</h2>'+((X().focus===3&&!X().pilotGear)?'Install the Horizon pilot for 3 IP.':'')+'<p>'+resetScope(X().focus)+'</p>Higher priorities go first. Equal priority favors deeper resets. Trials pause reset pilots.'),xkeys(12,13,14,15)]}
 }
})
