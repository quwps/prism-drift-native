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
 for(let i=0;i<150&&!isEndgame();i++)advance(60)
 if(player.o.total.lt(12))reset("o")
 check(isEndgame()&&player.a.achievements.length===98&&player.q.milestones.length===12,'finish')
 for(let id of [11,12,21,22,31,32]){
  press('a',id);check(player.a.reel>=0,'log');press('a',41);check(player.a.frame===1,'frame');press('a',42)
 }
 return [found(),player.o.total.toString(),player.timePlayed]
}
