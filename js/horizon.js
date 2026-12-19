// Beyond the Bell. The TMT loader can register this file before layers.js.
const seaNumber=n=>new Decimal(n)
const atSea=()=>player.t.points.toNumber()
const crossings=()=>[11,12,21,22].filter(i=>hasChallenge('d',i)).length
const atDepth=id=>inChallenge('d',id)
const seaText=fn=>['display-text',fn]
const seaButton=(title,onClick,canClick=()=>true)=>({title,onClick,canClick})
const seaUpgrade=(title,description,cost)=>({title,description,cost:seaNumber(cost)})
function seaLayer(name,row,position,color,parents,resource,layerShown,data){
 return {name,row,position,color,resource,layerShown,type:'none',
  branches:parents.map(id=>[id,color,6]),
  startData:()=>({unlocked:true,points:seaNumber(0),...data()}),
  doReset(){},milestonePopups:false}
}
function machine(id,title,cost){
 return {title,purchaseLimit:seaNumber(20),
  cost:n=>Decimal.pow(2.4,n).mul(cost).ceil(),
  display(){return 'Level '+getBuyableAmount(id,11)+' / 20<br>+15% base output per level<br>'+formatWhole(this.cost())+' '+layers[id].resource},
  canAfford(){return player[id].points.gte(this.cost())},
  buy(){player[id].points=player[id].points.sub(this.cost());addBuyables(id,11,seaNumber(1))}
 }
}
const pump=id=>getBuyableAmount(id,11).mul(.15).add(1)
const stock=id=>player[id].points.add(1).log10().add(1)
const flowText=id=>seaText(()=>format(seaRate(id))+' '+layers[id].resource+'/s')
const shipside=id=>['main-display',flowText(id),'blank','upgrades','buyables']
const returnPower=()=>1+atSea()*.12
function seaRate(id){
 const x=pump(id).mul(shopFactor(id,12,.002)).mul(shopFactor("z",11,cableBonus())).mul(tideRoute(true)).mul(returnPower()).mul(id==='c'&&atSea()>=7?1.2:1)
 switch(id){
  case 'b':return x.mul(found()/24).mul(hasUpgrade('b',12)?1.2:1).mul(hasUpgrade('d',11)?1.2:1)
   .mul(hasUpgrade('b',21)?stock('g'):1).mul(atDepth(11)?0:1)
  case 'r':return x.mul(stock('b')).mul(.12).mul(hasUpgrade('r',11)?1.2:1)
   .mul(hasChallenge('d',11)?1.2:1).mul(hasUpgrade('r',21)?stock('f'):1).mul(atDepth(12)?0:1)
  case 'h':return x.mul(stock('b')).mul(.08).mul(hasUpgrade('h',11)?1.2:1)
   .mul(hasChallenge('d',12)?1.2:1).mul(hasUpgrade('h',21)?stock('o'):1).mul(atDepth(21)?0:1)
  case 'c':{
   if(atDepth(22))return seaNumber(0)
   const reef=stock('r'),forge=stock('h')
   const course=[reef.mul(forge).sqrt(),reef.mul(.8),forge.mul(.8)][player.c.course]
   return x.mul(course)
    .mul(hasUpgrade('t',11)?1+Math.min(.5,player.b.wins*.1):1)
    .mul(hasUpgrade('t',12)?1+Math.min(.5,player.r.dives*.15):1)
    .mul(hasUpgrade('t',21)?1+Math.min(.5,player.h.wins*.1):1)
    .mul(hasUpgrade('t',31)?1+Math.min(.5,player.c.maps*.25):1)
    .mul(hasUpgrade('t',32)?1.2:1).mul(.08).mul(hasUpgrade('c',11)?1.2:1).mul(hasUpgrade('d',12)?1.2:1)
    .mul(hasUpgrade('c',12)?stock('g'):1).mul(hasChallenge('d',21)?1.2:1)
    .mul(hasUpgrade('c',21)?1+crossings()*.15:1).mul(hasUpgrade('d',21)?1.2:1)
  }
 }
}
function produce(id,dt){
 if(layers[id].layerShown())addPoints(id,seaRate(id).mul(dt))
}
function payout(id){
 activeWork(2)
 // A manual success still pays during a shutdown.
 const seconds=hasUpgrade('d',22)?60:30
 addPoints(id,seaRate(id).mul(seconds).max(30*returnPower()))
 if(firstVoyage()){
  const bonus=hasUpgrade('t',22)?seaRate('c').mul(20):seaNumber(0)
  addPoints('c',bonus.add((hasChallenge('d',22)?12:6)*returnPower()))
 }
 chime(16)
}

// Each valve toggles one adjacent pair. Even parity guarantees a solution.
const masks=[3,6,12,24,17]
const valveMask=i=>atDepth(11)?(1<<i)|(1<<((i+2)%5)):masks[i]
const valveLabel=i=>(i+1)+' + '+((i+(atDepth(11)?2:1))%5+1)
const locks=[27,10,12,18,30,23,9,15,20,5]
const valveButtons={}
masks.forEach((_,i)=>{
 valveButtons[[11,12,13,21,22][i]]=seaButton(()=>valveLabel(i),()=>{
  const b=player.b
  b.mask^=valveMask(i)
  if(!b.mask){
   b.wins++;b.mask=locks[b.wins%locks.length];payout('b')
  }
 })
})
valveButtons[23]=seaButton('Restart',()=>player.b.mask=locks[player.b.wins%locks.length])
addLayer('b',{
 ...seaLayer('Brine works',2,1,'#54d9ff',['g'],'brine',()=>found()>=24,()=>({mask:locks[0],wins:0})),
 clickables:valveButtons,
 buyables:{11:machine('b','Siphon',45)},
 upgrades:{
  11:seaUpgrade('Salt drill','Quarry production ×1.2.',60),
  12:{...seaUpgrade('Intake','+20% brine flow.',240),unlocked:()=>earned(28)},
  21:{...seaUpgrade('Organ pipes','Held chords multiply brine by 1 + log₁₀(chords + 1).',950),unlocked:()=>earned(36)}
 },
 update(dt){produce('b',dt)},
 tabFormat:{
  Pumps:{content:[...shipside('b'),seaText(()=>'Keep brine in reserve to feed the Reef at 60 minerals and Foundry at one star.')]},
  Valves:{content:[seaText(()=>'Shut every blue valve. Each button flips a pair. Solved · '+player.b.wins),
   seaText(()=>'<div class="valves">'+masks.map((_,i)=>'<b class="'+(player.b.mask&(1<<i)?'open':'')+'">'+(i+1)+'</b>').join('')+'</div>'),
   'clickables',seaText(()=>'A clear pays at least 30 brine and adds charts after surfacing.')]}
 }
})

// Dive with a visible leak risk. A leak costs all unsecured pearls.
const catchSize=()=>1+((player.r.seed>>>8)%4)
const safeDepth=()=>atDepth(12)?4:3
const leak=()=>Math.min(80,player.r.depth*(hasUpgrade('r',22)?6:10))
function dive(){
 const r=player.r
 r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0
 if(r.seed%100<leak()){r.depth=r.cargo=0;r.report='Hull leak. The basket is empty.';return}
 r.depth++;r.cargo+=catchSize()*r.depth
 r.report='Recovered '+catchSize()+' × '+r.depth
}
addLayer('r',{
 ...seaLayer('Reef',3,0,'#88efad',['b'],'pearls',()=>found()>=60,()=>({depth:0,seed:731,cargo:0,dives:0,report:'Lines ready.'})),
 buyables:{11:machine('r','Nursery',70)},
 upgrades:{
  11:seaUpgrade('Moon pool','+20% pearl growth.',90),
  12:{...seaUpgrade('Nacre','Facet gain ×1.2.',250),unlocked:()=>earned(64)},
  21:{...seaUpgrade('Pearl eye','Held facets increase growth logarithmically.',750),unlocked:()=>earned(72)},
  22:{...seaUpgrade('Resin','Reduce leak risk from 10 to 6 percentage points per depth.',1200),unlocked:()=>earned(88)}
 },
 update(dt){produce('r',dt)},
 clickables:{
  11:seaButton('Dive deeper',dive,()=>player.r.depth<8),
  12:seaButton('Surface',()=>{
   const r=player.r
   addPoints('r',seaNumber(r.cargo*returnPower()))
   if(r.depth>=safeDepth()){r.dives++;payout('r')}
   r.report='Banked '+r.cargo+' base pearls.';r.cargo=r.depth=0
  },()=>player.r.depth>0)
 },
 tabFormat:{
  Nursery:{content:shipside('r')},
  Dive:{content:[seaText(()=>'<div class="soundings">'+Array.from({length:8},(_,i)=>i<player.r.depth?'◆':'◇').join(' ')+'</div>'),
   seaText(()=>player.r.report+'<br>Depth '+player.r.depth+' / 8 · Cargo '+player.r.cargo+' · Next leak risk '+leak()+'%'),
   'clickables',seaText(()=>'Deeper catches scale with depth. Surface at depth '+safeDepth()+'+ for a bonus. Safe returns · '+player.r.dives)]}
 }
})

const initialHeat=()=>atDepth(21)?4:0
const temperatures=[7,11,2,13,5,1,10,4]
const firing=()=>temperatures[player.h.wins%temperatures.length]
function heatButton(label,fn){
 return seaButton(label,()=>{
  const h=player.h
  h.temp=fn(h.temp);h.moves++
  if(h.temp===firing()){
   h.wins++;h.report='Annealed in '+h.moves+' moves.';payout('h');h.moves=0;h.temp=initialHeat()
  }else if(h.temp<0||h.temp>16||h.moves>=5){
   h.temp=initialHeat();h.moves=0;h.report='Cracked. Start again.'
  }else h.report='Heating'
 })
}
addLayer('h',{
 ...seaLayer('Foundry',3,1,'#ffa27f',['o','b'],'glass',()=>player.o.total.gte(1)&&found()>=24,
  ()=>({temp:0,moves:0,wins:0,report:'Cold kiln'})),
 buyables:{11:machine('h','Crucible',65)},
 upgrades:{
  11:seaUpgrade('Baffles','+20% glass production.',80),
  12:{...seaUpgrade('Silvering','Increase star gain by 20% before the softcap.',320),unlocked:()=>earned(40)},
  21:{...seaUpgrade('Solar oven','Held stars increase glass production logarithmically.',840),unlocked:()=>earned(56)}
 },
 update(dt){produce('h',dt)},
 clickables:{
  11:heatButton('Heat +3',x=>x+3),12:heatButton('Vent −2',x=>x-2),
  21:heatButton('Double',x=>2*x),22:seaButton('Quench',()=>{player.h.temp=initialHeat();player.h.moves=0})
 },
 tabFormat:{
  Glass:{content:shipside('h')},
  Kiln:{content:[seaText(()=>'<h1 class="flame">'+player.h.temp+'° → '+firing()+'°</h1><br>'+player.h.report),
   'clickables',seaText(()=>'<div class="kiln">'+Array.from({length:17},(_,n)=>'<i class="'+(n===firing()?'goal':n<=player.h.temp?'hot':'')+'"></i>').join('')+'</div>'),
   seaText(()=>'Hit the target in five moves. Stay within 0–16°. Moves left · '+(5-player.h.moves)+' · Panes fired · '+player.h.wins)]}
 }
})

const headings=['Strait','Reef passage','Glass channel']
function headingDisplay(){
 const pos=player.c.bearing
 return '<svg viewBox="0 0 180 164" width="200" role="img" aria-label="Heading '+bearings[pos]+'"><circle cx="90" cy="82" r="58" fill="#1d2543" stroke="#967fc8" stroke-width="2"/>'+
 bearings.map((dir,i)=>{
  const angle=i*Math.PI/4
  return '<text x="'+(90+71*Math.sin(angle))+'" y="'+(86-71*Math.cos(angle))+'" text-anchor="middle" font-size="12" fill="'+(i===buoys()[player.c.mark]?'#ffcf72':'#ede4ff')+'">'+dir+'</text>'
 }).join('')+'<g transform="rotate('+pos*45+' 90 82)"><path fill="#ffca77" d="M90 29l-9 53h18z"/><path fill="#7868a9" d="M90 135l-9-53h18z"/></g><circle cx="90" cy="82" r="5" fill="#ffffff"/></svg>'
}
const courseButtons={}
headings.forEach((name,i)=>{
 courseButtons[11+i]=seaButton(name,()=>player.c.course=i,()=>player.c.course!==i)
})
// Eight winds on a circular compass. A legal route visits three buoys
// in order, with six moves available. Generate targets from a legal walk.
const bearings=['N','NE','E','SE','S','SW','W','NW']
function buoys(){
 const n=player.c.maps
 let x=0
 return [0,1,2].map(i=>{
  x=(x+(((n+i*3)%5<2)?2:7)+((n>>i)&1?2:0))%8
  return x
 })
}
function steer(delta){
 const c=player.c
 c.bearing=(c.bearing+delta+8)%8;c.turns++
 if(c.bearing===buoys()[c.mark])c.mark++
 if(c.mark===3){
  c.maps++;activeWork(2.5);c.report='Route charted · +2.5% growth.'
  addPoints('c',seaRate('c').mul(40).max(40*returnPower()))
  chime(21)
 }else if(c.turns===6)c.report='Fog closed in.'
 else {c.report='Under way';return}
 c.bearing=c.turns=c.mark=0
}
courseButtons[21]=seaButton('Port −1',()=>steer(-1))
courseButtons[22]=seaButton('Starboard +2',()=>steer(2))
courseButtons[23]=seaButton('Return north',()=>{player.c.bearing=player.c.turns=player.c.mark=0})
addLayer('c',{
 ...seaLayer('Charts',4,0,'#c2aeff',['r','h'],'charts',firstVoyage,
  ()=>({course:0,maps:0,turns:0,mark:0,bearing:0,report:'Under way'})),
 buyables:{11:machine('c','Survey crew',140)},
 upgrades:{
  11:seaUpgrade('Tide table','+20% chart output.',150),
  12:seaUpgrade('Sonar','Held chords multiply charts by 1 + log₁₀(chords + 1).',520),
  21:seaUpgrade('Pilot guild','+15% chart output per crossing.',1650)
 },
 update(dt){produce('c',dt)},
 clickables:courseButtons,
 tabFormat:{
  Survey:{content:[...shipside('c'),seaText(()=>'Spend 600 charts on the first Beacon lens. Reserve pearls and glass to boost charting.')]},
  Helm:{content:[flowText('c'),seaText(()=>headings[player.c.course]+' · Strait balances both stocks. Side routes use 80% of one stock factor.'),
   ['clickables',[1]],
   seaText(()=>headingDisplay()+'<br>'+bearings[player.c.bearing]+' · '+player.c.report+' · '+(6-player.c.turns)+' moves left<br>'+
    buoys().map((x,i)=>i<player.c.mark?'✓':bearings[x]).join(' → ')),
   ['clickables',[2]],seaText(()=>'Visit three buoys in order in six moves for 40 seconds of charts. Compass runs clockwise from N through NE, E, SE, S, SW, W, NW. Routes · '+player.c.maps)]}
 }
})

const counters=()=>[player.b.wins,player.r.dives,player.h.wins,player.c.maps]
const crossingNames=['valve clears','deep returns','fired panes','routes']
const trials={}
for(const [id,name,threshold,rule,targets,rewardText] of [
 [11,'Salt drought',0,'Brine stops. Pairs now skip one valve. Solve boards in Brine works → Valves.',[3,0,0,0],'+20% pearl flow.'],
 [12,'Red water',1,'Pearls stop. Bank at depth 4 or deeper in Reef → Dive.',[0,3,0,0],'+20% glass flow.'],
 [21,'Cold sun',2,'Glass stops. Start each firing at 4°. Fire exact temperatures in Foundry → Kiln.',[0,0,4,0],'+20% chart output.'],
 [22,'Blank horizon',4,'Chart engines stop. Complete a circuit across all four games.',[1,1,1,2],'Double the flat chart bonus from the three workshops.']
]){
 trials[id]={
  name,challengeDescription:rule,rewardDescription:rewardText+' Earn one seal.',
  unlocked:()=>atSea()>=threshold,
  onEnter(){
   player.d.start=counters()
   if(id===21){player.h.temp=4;player.h.moves=0}
  },
  onExit(){if(id===21){player.h.temp=0;player.h.moves=0}},
  goalDescription:()=>targets.map((n,i)=>n?((atDepth(id)?counters()[i]-player.d.start[i]:0)+' / '+n+' '+crossingNames[i]):'').filter(Boolean).join('<br>'),
  canComplete:()=>targets.every((n,i)=>counters()[i]-player.d.start[i]>=n),
  onComplete(){addPoints('d',seaNumber(1))}
 }
}
addLayer('d',{
 ...seaLayer('Crossings',4,1,'#f792ba',['h','r'],'seals',firstVoyage,()=>({start:[0,0,0,0]})),
 challenges:trials,
 upgrades:{
  11:seaUpgrade('Wellhead','+20% brine.',1),
  12:seaUpgrade('Pilot light','+20% chart output.',1),
  21:seaUpgrade('Star atlas','+20% chart output again.',1),
  22:seaUpgrade('Prize purse','Double workshop time awards from 30 to 60 seconds.',1)
 },
 tabFormat:{
  Trials:{content:[seaText(()=>crossings()+' / 4 crossings · Unlock at 0, 1, 2 and 4 lenses. Start one, play the indicated games, then return here to finish. Changing trials discards progress.'),'challenges']},
  Seals:{content:['main-display','upgrades']}
 }
})

const beaconMilestones=[
 [1,'Red water opens. The first lens shows a ship under the floor.'],
 [2,'Cold sun opens. A shadow crosses the forge at noon.'],
 [3,'Automatic siphons. The intake starts beating like a heart.'],
 [4,'Blank horizon opens. Every coast vanishes from the maps.'],
 [5,'Automatic nurseries and crucibles. Green light fills the bilge.'],
 [6,'Survey crews survive lens resets. The crew remembers your name.'],
 [7,'Chart output rises 20%. A hundred voices count down together.'],
 [8,'Ignite the beacon after four crossings. The fog is listening.']
]
function tend(id){
 const item=layers[id].buyables[11]
 if(getBuyableAmount(id,11).lt(20)&&item.canAfford())buyBuyable(id,11)
}
function project(tier,layer,unit,cost,title,text){
 return {...seaUpgrade(title,text,cost),currencyInternalName:'points',currencyDisplayName:unit,
  currencyLayer:layer,unlocked:()=>atSea()>=tier}
}
function lantern(){
 const lights=Array.from({length:8},(_,i)=>'<rect x="'+(49+i*8)+'" y="25" width="5" height="14" fill="'+(i<atSea()?'#ffdf78':'#334362')+'"/>').join('')
 return '<svg width="230" viewBox="0 0 160 90" role="img" aria-label="Beacon with '+atSea()+' lenses" shape-rendering="crispEdges">'+
 '<path fill="#15223f" d="M0 0h160v90H0z"/><path fill="#9ad8ff" d="M23 9h2v6h-2zm-2 2h6v2h-6zm109 4h2v2h-2zM7 38h2v2H7zm137 9h2v2h-2z"/>'+
 '<path fill="#ffdc82" opacity="'+(atSea()/10)+'" d="M0 13L48 26v11L0 48zM160 13L112 26v11l48 11z"/>'+
 '<path fill="#9fcde5" d="M62 40h36l9 39H53z"/><path fill="#476291" d="M82 40h16l9 39H82z"/>'+
 '<path fill="#ed896d" d="M41 22l39-15 39 15zM59 51h42l2 9H57z"/><path fill="#0c1427" d="M42 22h76v22H42zM73 65h12v16H73z"/>'+lights+
 '<path fill="#43879f" d="M0 80h160v10H0z"/><path fill="#aae8ec" d="M10 83h27v2H10zM119 86h21v2h-21zM70 81h18v2H70z"/></svg>'
}
addLayer('t',{
 name:'Beacon',symbol:'T',color:'#ffe293',row:5,branches:[['c','#ffe293',7],['d','#ffe293',7]],
 type:'static',resource:'lenses',baseResource:'charts',baseAmount:()=>player.c.points,
 startData:()=>({unlocked:true,points:seaNumber(0),lit:false,tend:true}),
 requires:seaNumber(600),base:3,exponent:1,roundUpCost:true,
 layerShown:firstVoyage,resetsNothing:true,
 prestigeButtonText(){
  if(atSea()>=8)return 'All eight lenses installed'
  return 'Install lens '+(atSea()+1)+'<br><br>'+formatWhole(player.c.points)+' / '+formatWhole(getNextAt('t'))+' charts'
 },
 canReset:()=>hasPort('t')&&firstVoyage()&&atSea()<8&&player.c.points.gte(getNextAt('t')),
 onPrestige(){
  player.c.points=seaNumber(0)
  if(atSea()<5)setBuyableAmount('c',11,seaNumber(0))
  chime(24)
 },
 automate(){
  if(!player.t.tend)return
  if(atSea()>=3)tend('b')
  if(atSea()>=5){tend('r');tend('h')}
 },
 upgrades:{
  11:project(2,'b','brine',25000,'Pressure lamp','+10% charts per valve board, up to +50%.'),
  12:project(3,'r','pearls',18000,'Pearl inlay','+15% charts per deep return, up to +50%.'),
  21:project(4,'h','glass',30000,'Fresnel lens','+10% charts per pane fired, up to +50%.'),
  22:project(5,'f','facets',50000,'Signal relay','Workshop wins add 20 seconds of charts.'),
  31:project(6,'c','charts',60000,'Sea atlas','+25% charts per Helm route, up to +50%.'),
  32:project(7,'o','stars',10,'Daylight','+20% chart production.')
 },
 milestones:Object.fromEntries(beaconMilestones.map(([n,text],i)=>[i,{
  requirementDescription:'Lens '+n,effectDescription:text,done:()=>atSea()>=n
 }])),
 clickables:{
  11:{...seaButton('Auto crews',()=>player.t.tend=!player.t.tend),unlocked:()=>atSea()>=3,display:()=>player.t.tend?'On · tap to pause':'Off · tap to resume'},
  12:seaButton('Ignite beacon',()=>{player.t.lit=true;newSea();chime(24);save()},()=>!player.t.lit&&atSea()>=8&&crossings()===4)
 },
 tabFormat:{
  Tower:{content:[seaText(lantern),'main-display','prestige-button','resource-display',
  seaText(()=>player.t.lit?'The beacon reveals a second coastline. Open Wake below the tower.':atSea()<8?'Each lens adds 12% base output to sea works and quarry. Spend all charts and lose survey crews until lens 6. Keep all other progress.':'All eight lenses installed. Complete all crossings and ignite.'),
  seaText(()=>crossings()+' / 4 crossings'),'clickables']},
  Projects:{unlocked:()=>atSea()>=2,content:[seaText(()=>'New projects at lenses 2–7. Spend supplies from other layers. Previous wins count.'),'upgrades']},
  Log:{content:['milestones']}
 }
})
