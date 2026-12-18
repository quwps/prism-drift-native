// Advance only through TMT's game loop. Never assign balances or unlocks.
function expedition(){
 const check=(v,label)=>{if(!v)throw Error(label+' at '+found()+' minerals')}
 const advance=seconds=>{while(seconds>0){const dt=Math.min(seconds,maxTickLength());updateTemp();gameLoop(dt);seconds-=dt}updateTemp()}
 const purchase=(l,id)=>{updateTemp();buyUpg(l,id);check(hasUpgrade(l,id),l+id)}
 const press=(l,id)=>{updateTemp();clickClickable(l,id);updateTemp()}
 const reset=l=>{updateTemp();check(tmp[l].canReset,'reset '+l);doReset(l);advance(.1)}
 advance(12)
 check(found()>=1,'first find')
 purchase('q',11)
 advance(30)
 purchase('q',12)
 buyBuyable('q',11)
 check(lensCount().eq(1),'bit')
 advance(120)
 reset('f')
 check(lensCount().eq(0)&&hasMilestone('f',1),'facet reset')
 purchase('f',11);purchase('f',12)
 advance(120)
 check(found()>=24,'trials')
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
 purchase('o',11);purchase('o',12)
 advance(10);purchase('q',11);purchase('q',12)
 for(let i=0;i<150&&found()<96;i++)advance(60)
 if(player.o.total.lt(12))reset("o")
 check(firstVoyage()&&player.a.achievements.length===98&&player.q.milestones.length===12,'finish')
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
   if(player[id].points.lt(tmp[id].upgrades[key].cost))tick(3000)
   buy(id,key)
  }
  tick(600);buyBuyable(id,11);assert(getBuyableAmount(id,11).eq(1),'machine '+id)
 }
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
  for(let j=0;j<40&&!tmp.t.canReset;j++)tick(300)
  assert(tmp.t.canReset,'lens '+(i+1))
  doReset('t');tick(.1)
  assert(atSea()===i+1&&hasMilestone('t',i),'milestone '+i)
 }
 for(let i=0;i<8;i++){valves();cast();voyage()}
 for(const id of [11,12,21,22,31,32]){
  for(let n=0;n<30&&player[tmp.t.upgrades[id].currencyLayer].points.lt(tmp.t.upgrades[id].cost);n++)tick(600)
  buy("t",id)
 }
 assert(!tmp.t.canReset&&crossings()===4,'limit')
 if(ignite){tap('t',12);assert(isEndgame(),'ignite')}
 return [atSea(),crossings(),counters(),player.timePlayed]
}
