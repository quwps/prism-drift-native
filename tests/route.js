// Advance only through TMT's game loop. Never assign balances or unlocks.
function expedition(){
 const check=(v,label)=>{if(!v)throw Error(label+' at '+found()+' minerals')}
 const advance=seconds=>{while(seconds>0){const dt=Math.min(seconds,maxTickLength());updateTemp();gameLoop(dt);seconds-=dt}updateTemp()}
 const purchase=(l,id)=>{updateTemp();buyUpg(l,id);check(hasUpgrade(l,id),l+id)}
 const press=(l,id)=>{updateTemp();clickClickable(l,id);updateTemp()}
 const reset=l=>{updateTemp();check(tmp[l].canReset,'reset '+l);doReset(l);advance(.1)}
 const chart=id=>{check(nextPort()?.[0]===id&&nextPort()[2](),'chart '+id);openPort();updateTemp();check(hasPort(id),'opened '+id)}
 const confirmBefore=window.confirm
 try{
  for(let cycle=0;cycle<3;cycle++){
   advance(100)
   check(!tmp.q.upgrades[11].unlocked&&!tmp.f.canReset,'gated opening')
   for(let j=0;j<3;j++)press('q',11)
   check(works().temper===3&&!tmp.q.upgrades[12].unlocked,'single ranks')
   purchase('q',11);advance(900)
   for(const key of [21,12,22])purchase('q',key)
   if(cycle===2)break
   window.confirm=()=>false;press('q',12);check(hasUpgrade('q',22),'cancel rebuild')
   window.confirm=()=>true;press('q',12)
   check(works().temper===0&&!hasUpgrade('q',11)&&player.points.eq(0)&&player.q.points.eq(0)&&works().keels===cycle+1,'rebuild')
  }
 }finally{window.confirm=confirmBefore}
 const balance=player.points
 buyMaxBuyable('m',11);updateTemp()
 const count=rankOf('m',11)
 check(count>=5&&player.points.lt(tmp.m.buyables[11].cost)&&balance.sub(player.points).sub(Decimal.pow(1.006,count).sub(1).mul(20/.006)).abs().lt(1e-6),'exact bulk')
 advance(1800);chart('f')
 const before=player.survey.work
 press('q',21)
 check(player.f.points.gte(1)&&hasUpgrade('q',21)&&player.survey.work===before&&rankOf('m',11)===count,'cut')
 purchase('f',11)
 advance(4200);buyBuyable('q',11)
 check(lensCount().eq(1),'bit')
 reset('f')
 check(lensCount().eq(0)&&hasMilestone('f',1),'facet reset')
 chart('g');chart('a')
 purchase('f',12)
 for(let j=0;j<200&&found()<24;j++){
  advance(3600)
  if(earned(3)&&player.f.points.gte(12)&&!hasUpgrade('f',21))purchase('f',21)
 }
 check(found()>=24&&hasUpgrade('f',21),'trials')
 chart('x');chart('o')
 startChallenge('g',12)
 for(const n of [10,11,12,13,14,15]){
  if(n%2)press('g',22)
  for(let j=n%2?5:0;j<n;j+=2)press('g',21)
 }
 check(player.g.pours===6,'casts')
 startChallenge('g',12)
 advance(.1)
 check(hasChallenge('g',12)&&hasAchievement('a',332),'second trial')
 startChallenge('g',11)
 for(let i=0;i<5;i++){
  for(let j=0;j<60&&dial()!==pitch();j++)advance(.1)
  press('g',11)
 }
 startChallenge('g',11);advance(.1)
 check(hasChallenge('g',11)&&hasAchievement('a',331),'first trial')
 advance(3600)
 reset('f')
 reset('o')
 check(hasMilestone('o',1)&&player.f.points.eq(0),'star reset')
 chart('z')
 clickGrid('z',101);clickGrid('z',202)
 check(player.z.boards===1&&player.z.points.eq(1),'switchboard')
 updateTemp();buyBuyable('z',11);check(rankOf('z',11)===1,'coil')
 updateTemp();startChallenge('z',11);advance(.1)
 for(const id of [102,203,301,101])clickGrid('z',id)
 check(player.z.moves===3&&player.z.boards===1,'fuse move limit')
 press('z',11)
 for(const id of [102,203,101])clickGrid('z',id)
 advance(.1);startChallenge('z',11);advance(.1)
 check(hasChallenge('z',11)&&cableBonus()===.03,'limited cable')
 chart('b');advance(3000);buyBuyable('b',11)
 chart('e');advance(1200);buyBuyable('e',11)
 while(found()<36)advance(10800)
 chart('h');advance(6000);purchase('h',11)
 const beforeMirror=getPointGen();purchase('o',11);check(getPointGen().div(beforeMirror).sub(1.2).abs().lt(1e-9),'Sun mirror multiplier');purchase('o',12)
 advance(10);check(hasUpgrade("q",12),"star keeps tools")
 for(let j=0;j<500&&found()<96;j++)advance(10800)
 if(player.o.total.lt(12)||player.o.points.lt(10))reset("o")
 check(firstVoyage()&&player.a.achievements.length===98&&player.q.milestones.length===12,'finish')
 chart('r');chart('c')
 for(let id of [11,12,21,22,31,32]){
  press('a',id);check(player.a.reel>=0,'log');press('a',41);check(player.a.frame===1,'frame');press('a',42)
 }
 return [found(),player.o.total.toString(),player.timePlayed]
}

function beyond(ignite=true){
 const assert=(ok,what)=>{if(!ok)throw Error(what)}
 const tick=n=>{updateTemp();gameLoop(n);updateTemp()}
 const tap=(id,n)=>{updateTemp();clickClickable(id,n);updateTemp()}
 const buy=(id,n)=>{updateTemp();buyUpg(id,n);assert(hasUpgrade(id,n),id+n)}
 function solve(state,finished,moves,limit){
  const queue=[[state,[]]]
  for(let i=0;i<queue.length;i++){
   const [s,path]=queue[i]
   if(finished(s))return path
   if(path.length<limit)for(const [button,next] of moves(s))queue.push([next,path.concat(button)])
  }
  throw Error('unsolvable '+state)
 }
 function valves(){
  const path=solve(player.b.mask,x=>x===0,x=>masks.map((m,i)=>[[11,12,13,21,22][i],x^valveMask(i)]),5)
  for(const key of path)tap('b',key)
 }
 function cast(){
  const path=solve(player.h.temp,x=>x===firing(),x=>[[11,x+3],[12,x-2],[21,x*2]].filter(([,n])=>n>=0&&n<=16),5)
  for(const key of path)tap('h',key)
 }
 function surface(){
  for(let i=0;i<100&&player.r.depth<safeDepth();i++)tap('r',11)
  assert(player.r.depth>=safeDepth(),'dive')
  tap('r',12)
 }
 function voyage(){
  const route=buoys()
  const path=solve([0,0],([x,m])=>m===3,([x,m])=>[[-1,21],[2,22]].map(([delta,key])=>{
   const y=(x+delta+8)%8
   return [key,[y,m+Number(y===route[m])]]
  }),6)
  for(const key of path)tap('c',key)
 }
 assert(firstVoyage()&&!isEndgame(),'chapter boundary')
 tick(3000)
 for(const id of ['b','r','h','c']){
  for(const key of [11,12,21,...(id==='r'?[22]:[])]){
   for(let n=0;n<30&&player[id].points.lt(tmp[id].upgrades[key].cost);n++)tick(3000)
   if(!hasUpgrade(id,key))buy(id,key)
  }
  tick(6000);if(!rankOf(id,11))buyBuyable(id,11);assert(getBuyableAmount(id,11).eq(1),'machine '+id)
 }
 if(!hasPort('d'))openPort()
 for(let i=0;i<8;i++){
  const trial=[11,12,21,0,22][i]
  if(trial){
   updateTemp();startChallenge('d',trial);tick(.1)
   assert(atDepth(trial),'start '+trial)
   assert(seaRate(({11:'b',12:'r',21:'h',22:'c'})[trial]).eq(0),'shutdown')
   if(trial===11)for(let j=0;j<3;j++)valves()
   if(trial===12)for(let j=0;j<3;j++)surface()
   if(trial===21)for(let j=0;j<4;j++)cast()
   if(trial===22){valves();surface();cast();voyage();voyage()}
   startChallenge('d',trial);tick(.1)
   assert(hasChallenge('d',trial),'finish '+trial);buy('d',trial)
  }
  if(!hasPort('t'))openPort()
  for(let j=0;j<40&&!tmp.t.canReset;j++)tick(Math.min(72000,Math.max(300,tmp.t.nextAt.sub(player.c.points).div(seaRate('c').max(.01)).ceil().toNumber()+1)))
  assert(tmp.t.canReset,'lens '+(i+1))
  doReset('t');tick(.1)
  assert(atSea()===i+1&&hasMilestone('t',i),'milestone '+i)
 }
 for(let i=0;i<8;i++){valves();cast();voyage()}
 for(const id of [11,12,21,22,31,32]){
  for(let n=0;n<30&&player[tmp.t.upgrades[id].currencyLayer].points.lt(tmp.t.upgrades[id].cost);n++)tick(6000)
  buy("t",id)
 }
 assert(!tmp.t.canReset&&crossings()===4,'limit')
 if(ignite){tap('t',12);assert(player.survey.sea===1&&!isEndgame(),'ignite')}
 return [atSea(),crossings(),counters(),player.timePlayed]
}

function seven(final=true){
 const check=(v,why)=>{if(!v)throw Error(why+' · sea '+player.survey.sea)}
 const tick=dt=>{updateTemp();gameLoop(dt);updateTemp()}
 const press=(id,key)=>{updateTemp();clickClickable(id,key);updateTemp()}
 const s=player.survey
 for(let n=1;n<=6;n++){
  const id=passageFor(n),k=(n-1)%2,p=player[id],challenge=11+k
  check(s.sea===n&&s.count===0,'start')
  for(let i=0;i<96;i++){
   const seconds=(crystalGoal(n,i)-s.work)/workRate(tmp.pointGen)
   check(seconds>0&&seconds<259200,'attainable goal')
   tick(seconds+.001)
   check(s.count===i+1,'count')
   for(let j=0;j<3;j++){
    const goal=milestonesOfSea[j],key=11+10*k+j
    if(i+1<goal)check(!tmp[id].upgrades[key].unlocked,'license early')
    if(i+1===goal){
     check(hasAchievement('journal',awardsAt(n,j)),'rank')
     buyUpg(id,key);check(hasUpgrade(id,key),'project '+key)
    }
   }
  }
  check(!tmp[id].canReset,'trial lock')
  startChallenge(id,challenge);tick(.1)
  for(let win=0;win<=k;win++){
   if(id==='wake'){
    const target=k?'ALES':'SEAL',queue=[[p.word,[]]],seen=new Set()
    for(const [word,path] of queue){
     if(word===target){for(const key of path)press(id,key);break}
     if(seen.has(word))continue
     seen.add(word)
     queue.push([word.slice(1)+word[0],path.concat(11)],[word[1]+word[0]+word.slice(2),path.concat(12)])
    }
   }else if(id==='choir'){
    const notes=song()
    for(const note of k?notes.reverse():notes)press(id,[11,12,21][note])
   }else{
    const [a,b]=k?[12,21]:[21,12]
    for(const key of [a,11,b,a,22,11,a])press(id,key)
   }
   check(p.wins-p.start===win+1,'puzzle')
  }
  tick(.1);startChallenge(id,challenge);tick(.1)
  check(hasChallenge(id,challenge)&&(n===6||tmp[id].canReset),'trial completion')
  if(n===6&&final)orbitRoute();if(n<6||final){doReset(id);tick(.01);check(p.points.eq(k+1),'prestige')}
 }
 return {elapsed:player.timePlayed/3600,sea:s.sea}
}

// Complete the new route on a Homewater save using only purchases and gameLoop.
function orbitRoute(){
 const x=X(),old=window.confirm
 window.confirm=()=>true
 const check=(b,label)=>{if(!b)throw Error(label+' stage '+x.stage+' light '+x.points)}
 const tick=t=>{updateTemp();gameLoop(t);updateTemp()}
 const tap=id=>{updateTemp();check(tmp.x.clickables[id].canClick&&tmp.x.clickables[id].unlocked,'blocked '+id);clickClickable('x',id);updateTemp()}
 function reach(n){
  for(let i=0;i<50&&x.points.lt(n);i++)tick(Math.min(72000,Math.ceil(light(n).sub(x.points).div(orbitRate()).toNumber())+1))
  check(x.points.gte(n),'target '+n)
 }
 function ascend(){
  while(x.level[0]<orbitCap(0)){reach(orbitCost(0));tap(11)}
  tap(21)
 }
 function trial(i){tap(80+i);reach(testGoal[i]);tap(80+i);check(x.master&(1<<(i-1)),'trial '+i)}
 try{
  check(!shipReady('haven'),'Last light gate')
  ascend();check(x.asc[0]===1&&x.level[0]===0,'ascension')
  tap(123);tap(131)
  while(x.level[0]<orbitCap(0)){reach(orbitCost(0));tap(11)}
  tick(1);check(x.asc[0]===2,'pilot')
  tap(123)
  for(let j=0;j<2;j++){
   if(j)ascend()
   reach(10800);tap(31);check(x.points.eq(0)&&!!x.asc[0]===!!j,'preservation')
   tap(41);ascend();reach(10800);tap(31);tap(42);reach(25000);tap(32)
   if(!j){
    for(const k of [71,72,73,73,72,73])tap(k)
    check(x.secret,'echo')
    if(!x.solved){tap(71);tap(73);tap(72)}
    check(x.solved,'cipher')
   }
   trial(1);trial(2)
   for(const k of [61,62,63,64])tap(k)
   reach(1e5);tap(91);reach(300000);tap(33)
   check(x.ip.eq(0)&&!x.stars&&!x.gear&&!x.generators,'deep reset')
  }
  check(x.cleared===3,'mastery')
  trial(3);tap(92);reach(1e5);tap(91)
  tap(101);reach(300000);tap(102)
  for(const k of [111,112,113])tap(k)
  reach(500000);tap(103)
  if(player.e.plates.lt(1)){
   updateTemp();buyBuyable('e',11);tick(6000);stampPlates()
  }
  ascend();ascend();ascend()
  const actions=[[],[172,171,173],[181,181,181],[182,182,182],[191,191,191,192],[201],[],[211,211,211],[221,221,221],[231,231,231],[241,241,241,241,241,241],[]]
  for(let i=0;i<12;i++){
   if(i===6){trial(1);ascend();ascend();ascend()}
   for(const key of actions[i]){reach(100000);tap(key)}
   reach(stationCost());tap(161)
  }
  check(shipReady('haven')&&x.stage===20,'fleet')
  return player.timePlayed/3600
 }finally{window.confirm=old}
}
