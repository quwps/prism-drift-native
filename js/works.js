// The first two dry docks are a complete restart of the production available then.
const works=()=>player.m
const rankOf=(id,key)=>getBuyableAmount(id,key).toNumber()
const temperCost=()=>new Decimal(5).mul(Decimal.pow(1.45,works().temper)).div(shopFactor('m',22,.01)).ceil()
const temperPower=()=>1+works().temper*.025
const hullPower=()=>1+works().keels*.18
const toolReady=()=>works().keels>=2
const shopFactor=(layer,key,step)=>1+rankOf(layer,key)*step
const dustFactor=()=>shopFactor('m',11,.0004)
const gritFactor=()=>shopFactor('m',12,.0006)*(hasUpgrade('q',21)?1.08:1)
const tuneDust={
 title:'Temper dust',display:()=> 'Rank '+works().temper+' · ×'+temperPower().toFixed(3)+'<br>+0.025 per rank<br>'+formatWhole(temperCost())+' dust',
 canClick:()=>player.points.gte(temperCost()),
 onClick(){if(!this.canClick())return;player.points=player.points.sub(temperCost());works().temper++}
}
function nextTool(){
 if(hasPort("f"))return null
 if(works().temper<3&&!hasUpgrade('q',11))return ['Temper dust · '+works().temper+' / 3',works().temper/3]
 for(const [key,name,cost] of [[11,'Wash pan',12],[21,'Chisel',36],[12,'Sluice',108],[22,'Mill',324]]){
  if(!hasUpgrade('q',key))return [name+' · '+cost+' grit',player.q.points.div(cost).min(1).toNumber()]
 }
 if(!toolReady())return ['Rebuild · '+(works().keels+1)+' / 2',1]
 return null
}
function rebuild(){
 const m=works()
 if(toolReady()||!hasUpgrade('q',22))return
 if(!confirm('Rebuild the quarry? Clear all dust, grit, temper ranks, bits, tools and loom factors. Keep crystals, records and hulls. Gain +18% base production and unlock '+(m.keels?'facet cutting':'the Factor Loom')+'.'))return
 player.points=new Decimal(0)
 layerDataReset('q',['total','milestones'])
 m.temper=0;m.keels++
 player.subtabs.q.mainTabs='Dig'
 for(const k of [11,12])setBuyableAmount('m',k,new Decimal(0))
 needCanvasUpdate=true
 if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)makeParticles({image:crystal(0),time:.8,spread:28,speed:5,width:20,height:20,gravity:.3},7)
 chime(7);updateTemp()
}
const dryDock={title:'Rebuild quarry',unlocked:()=>!toolReady()&&hasUpgrade('q',22),canClick:()=>!toolReady()&&hasUpgrade('q',22),
 display:()=>'+18% base production · unlock '+(works().keels?'facets':'Factor Loom')+'<br>Clears this run including factors. Keeps crystals and hulls.',onClick:rebuild}

// Each chart is explicitly opened. Previously opened destinations never vanish on a reset.
const ports=[
 ['f','Finish the second rebuild and restore the Mill',()=>toolReady()&&hasUpgrade('q',22),'q'],
 ['g','Earn 3 total facets',()=>player.f.total.gte(3),'f'],
 ['a','Cut a facet and find Quartz',()=>player.f.total.gte(1)&&found()>0,'q'],
 ['x','Fit Rain wheel and find 4 crystals',()=>hasUpgrade('f',12)&&found()>=4,'f'],
 ['o','Find 8 crystals and hold 40 facets',()=>found()>=8&&player.f.points.gte(40),'f'],
 ['z','Raise a star and find 16 crystals',()=>player.o.total.gt(0)&&found()>=16,'o'],
 ['b','Solve the cable board and find 24 crystals',()=>player.z.boards>0&&found()>=24,'z'],
 ['e','Install a Siphon in Brine',()=>rankOf('b',11)>0,'b'],
 ['h','Build an Impeller and find 36 crystals',()=>rankOf('e',11)>0&&found()>=36,'e'],
 ['r','Fit Baffles and find 60 crystals',()=>hasUpgrade('h',11)&&found()>=60,'h'],
 ['c','Collect 96 crystals and 12 lifetime stars',()=>firstVoyage(),'q'],
 ['d','Buy Tide table in Charts',()=>hasUpgrade('c',11),'c'],
 ['t','Finish Salt drought in Crossings',()=>hasChallenge('d',11),'d']
]
function hasPort(id){return works().opened.includes(id)}
function nextPort(){return ports.find(([id])=>!hasPort(id))}
function openPort(){
 const next=nextPort()
 if(!next||!next[2]())return
 works().opened.push(next[0]);needCanvasUpdate=true;updateTemp();visit(next[0])
}
function heading(){
 const t=nextTool(),next=nextPort()
 if(t)return t[0]
 if(next)return next[2]()?'Open '+layers[next[0]].name:next[1]
 if(!player.t.lit)return atSea()<8?'Install lens '+(atSea()+1)+' in Beacon':'Clear all Crossings and ignite'
 if(player.survey.sea===7)return 'Seven harbors restored'
 return nextOrder(passageFor(player.survey.sea))
}
const chartButton={title:()=>heading(),display:()=>{
 const p=nextPort()
 return nextTool()?'Quarry':p?p[2]()?'Chart this destination →':'Go to '+layers[p[3]].name+' →':'Follow voyage →'
},canClick:()=>true,onClick(){
 if(nextTool())return visit('q','Dig')
 const p=nextPort()
 if(p)return p[2]()?openPort():visit(p[3])
 if(player.survey.sea===6&&player.survey.count===96&&!stageAt(20))return visit('x')
 visit(player.t.lit&&player.survey.sea<7?passageFor(player.survey.sea):'t')
}}

// Geometric totals use the same price series for a single purchase and Buy Max.
function series(layer,id,title,wallet,unit,base,ratio,limit,benefit,unlocked){
 const n=()=>rankOf(layer,id)
 const cost=()=>Decimal.pow(ratio,n()).mul(base)
 const total=k=>k===1?cost():cost().mul(Decimal.pow(ratio,k).sub(1)).div(ratio-1)
 function maximum(){
  let lo=0,hi=limit-n()
  while(lo<hi){
   const mid=Math.ceil((lo+hi)/2)
   if(wallet().points.gte(total(mid)))lo=mid
   else hi=mid-1
  }
  return lo
 }
 function buy(k){
  if(k<1||k+n()>limit||!unlocked())return
  const w=wallet(),price=total(k)
  if(w.points.lt(price))return
  w.points=w.points.sub(price);addBuyables(layer,id,new Decimal(k))
 }
 return {title,unlocked,purchaseLimit:new Decimal(limit),cost,
  display:()=>formatWhole(n())+' / '+formatWhole(limit)+'<br>'+benefit(n())+'<br>'+(n()===limit?'Complete':format(cost())+' '+unit),
  canAfford:()=>n()<limit&&wallet().points.gte(cost()),buy:()=>buy(1),buyMax:()=>buy(maximum())}
}
function repeat(layer,id,title,source,unit,base,ratio,limit,benefit,unlocked){
 const l=layers[layer],b=series(layer,id,title,()=>source?player[source]:player,unit,base,ratio,limit,benefit,unlocked)
 l.buyables??={};l.clickables??={}
 l.buyables[id]=b
 const key=id+50
 l.clickables[key]={title:'Buy max',display:()=>title,unlocked,canClick:()=>b.canAfford(),onClick:()=>buyMaxBuyable(layer,id)}
 return ['column',[['buyable',id],['clickable',key]]]
}
addLayer('m',{
 name:'Factor Loom',symbol:'M',row:0,position:3,branches:['q'],color:'#f8c58e',type:'none',resource:'threads',
 layerShown:()=>works().keels>0,doReset(){},
 startData:()=>({unlocked:true,points:new Decimal(0),keels:0,temper:0,opened:[]}),
 milestones:{
  0:{requirementDescription:'First hull',effectDescription:'Weave dust factors. Rebuild once more to keep them.',done:()=>works().keels>=1},
  1:{requirementDescription:'Second hull',effectDescription:'Factors survive all facet and star resets.',done:toolReady}
 },
 tabFormat:{Weave:{content:[]},Hulls:{content:['milestones']}}
})

// Crosswind cable puzzle. Each press inverts a row and column, including the junction once.
// Generate each board by legal moves from the all-lit solution.
const squares=[101,102,103,201,202,203,301,302,303]
const touches=(a,b)=>Math.floor(a/100)===Math.floor(b/100)||a%100===b%100
function cableSeed(n,id){
 let state=true
 for(let k=0;k<2+n%4;k++)if(touches(squares[(n+4*k)%9],id))state=!state
 return state
}
function restoreCable(){
 const z=player.z
 z.moves=0
 for(const j of squares)setGridData('z',j,cableSeed(z.boards,j))
}
const cableBonus=()=>hasChallenge('z',11)?.03:.02
function cableLimit(){return 2+player.z.boards%4}
function cableReady(){
 const z=player.z
 return !inChallenge('z',11)||(z.boards===z.start&&z.moves<cableLimit())
}
function switchCable(id){
 const z=player.z
 for(const j of squares)if(touches(j,id))setGridData('z',j,!getGridData('z',j))
 z.moves++
 if(squares.every(j=>getGridData('z',j))){
  z.boards++;z.moves=0;z.points=z.points.add(1)
  for(const j of squares)setGridData('z',j,cableSeed(z.boards,j))
  chime(12)
 }
}
addLayer('z',{
 name:'Cable House',symbol:'Z',row:2,position:2,branches:['o'],type:'none',color:'#9cdcff',resource:'coils',
 layerShown:()=>hasPort('z'),doReset(){},
 startData:()=>({unlocked:true,points:new Decimal(0),boards:0,moves:0,start:0}),
 grid:{rows:3,cols:3,getStartData:id=>cableSeed(0,id),getCanClick:cableReady,
  getDisplay:data=>data?'◆':'○',getStyle:data=>({background:data?'#89ebd2':'#21374c',color:data?'#092338':'#e4f6ff',width:'64px',height:'64px',fontSize:'24px'}),
  onClick(data,id){switchCable(id)}},
 clickables:{11:{title:'Restore board',canClick:()=>true,onClick:restoreCable}},
 challenges:{11:{
  name:'Last fuse',unlocked:()=>player.z.boards>0,
  challengeDescription:'Start fresh. Switch to Circuit. Light the board before the fuse runs out. Restore for another attempt.',
  goalDescription:()=>inChallenge('z',11)&&player.z.boards>player.z.start?'Circuit closed':'Solve in '+cableLimit()+' moves',
  rewardDescription:'Each installed Parallel line now adds 3% sea flow instead of 2%.',
  onEnter(){player.z.start=player.z.boards;restoreCable()},
  canComplete:()=>player.z.boards>player.z.start
 }},
 achievements:{11:{name:'Landline',done:()=>player.z.boards>0,tooltip:'Light all nine junctions. Connect Brine at 24 finds.'}},
 tabFormat:{Circuit:{content:['main-display',['display-text',()=>'Light all nine junctions. A press flips its row and column once. Earn one coil per board.<br>Boards '+player.z.boards+' · Moves '+player.z.moves+(inChallenge('z',11)?(player.z.boards>player.z.start?'<br>Return to Fuse to claim.':'<br>'+ (cableLimit()-player.z.moves)+' moves left · Restore to retry'):player.z.moves>6?'<br>Restore and try row '+Math.floor(player.z.boards%9/3+1)+', column '+(player.z.boards%3+1)+'.':'')],'grid',['clickable',11]]}}
})

const keeperNotes={
 q:['The folded boat','I folded a boat from the first payroll slip. By morning the paper was gone, and a little brass hull was rocking in the wash pan.'],
 m:['Warp and weft','A grain of grit catches in the shuttle. Every time I pull it free the tide outside draws back another inch.'],
 f:['The missing edge','My apprentice cut a seventh face into a six-sided stone. It reflects the workshop as it was before the water came.'],
 a:['Cabinet 96','The drawers are numbered in my handwriting. Someone has changed the labels from mineral names to street addresses.'],
 g:['The tuning fork','Hold it under the pier. Between the two notes you can hear a woman asking the time.'],
 x:['Clock without hands','The rings measure distance. Foam marks the shore, Amber the reef, Violet the place where the missing ships have gathered.'],
 o:['False stars','At noon the stars move in pairs. The smaller lights are lanterns swinging from the sterns of fishing boats.'],
 z:['The last wire','A cable runs down through the floor into the drowned district. Light all nine rooms and the pump keeper will answer.'],
 b:['Low water','The pump keeper says we have been talking for years. Today is the first day I have heard his voice.'],
 e:['A copper thumbprint','The first plate carries the print of a hand too small to turn the valve. I keep it in my coat.'],
 h:['Window glass','We melted the schoolhouse windows last. The alphabet is still there if you breathe on the glass.'],
 r:['The pearl beds','The diver pries open a shell. Inside is a dry envelope with my name on it.'],
 c:['An inland sea','Lay the charts on top of each other. Every safe channel traces a street on the old town plan.'],
 d:['Four ferrymen','One takes salt, one takes glass, one takes light. The last takes the name of the place you are leaving.'],
 t:['The eighth lens','The beam reaches the horizon and bends back. A line of doors opens along the quay.'],
 wake:['Returned mail','The first letter I deliver is a bill for the brass in a small boat. It was paid in full before I was born.'],
 choir:['The fourth part','Three voices sing below the hull. The fourth is the creak of the floorboards under my feet.'],
 haven:['Room for one more','The last passenger carries a folded slip of paper. She asks if I remember how to make a boat.'],
 journal:['Inside cover','If the ink runs, hold this page to the lamp. The little holes are a map.'],
 wheel:['Brass dust','The notch is worn smooth where my mother rested her thumb. I count the turns the way she taught me.']
}
function installWorks(){
 for(const [id] of ports)layers[id].layerShown=()=>hasPort(id)
 layers.f.canReset=()=>hasPort('f')&&player.points.gte(60)
 layers.o.canReset=()=>hasPort('o')&&player.f.points.gte(40)
 layers['tree-tab'].clickables[21]=chartButton
 layers['tree-tab'].tabFormat.unshift(['clickable',21])
 const m=layers.m
 const dust=repeat('m',11,'Dust factor',null,'dust',20,1.006,3000,n=>'+0.04% base dust · ×'+(1+n*.0004).toFixed(4),()=>works().keels>0)
 const grit=repeat('m',12,'Grit factor','q','grit',30,1.006,3000,n=>'+0.06% base grit · ×'+(1+n*.0006).toFixed(4),()=>toolReady()&&rankOf('m',11)>=5)
 const lap=repeat('m',21,'Fine teeth','f','facets',4,1.025,1000,n=>'Bit cost ÷'+(1+n*.002).toFixed(3),()=>hasPort('f')&&rankOf('m',12)>=5)
 const gear=repeat('m',22,'Reduction gear','o','stars',1,1.15,200,n=>'Temper cost ÷'+(1+n*.01).toFixed(2),()=>hasPort('o')&&rankOf('m',21)>=3)
 m.microtabs={shuttle:{
  Thread:{content:[['display-text',()=>format(player.points)+' dust · '+format(player.q.points)+' grit<br>'+(toolReady()?'Five dust factors open grit. Five grit factors open gearing after charting F.':'Rebuilding clears factors. Grit weaving opens after hull two and five dust factors.')],dust,grit]},
  Gearing:{unlocked:()=>hasPort('f')&&rankOf('m',12)>=5,content:[lap,gear]}
 }}
 m.tabFormat.Weave.content=[['microtabs','shuttle']]
 m.bars={warp:{direction:RIGHT,width:258,height:18,progress:()=>rankOf('m',11)/3000,display:()=>rankOf('m',11)+' / 3,000 dust factors',fillStyle:{background:'#30615e'}}}
 m.tabFormat.Weave.content.unshift(['bar','warp'])
 layers.z.tabFormat.Fuse={unlocked:()=>player.z.boards>0,content:['challenges']}
 layers.z.tabFormat.Coils={unlocked:()=>player.z.boards>0,content:['main-display',
  repeat('z',11,'Parallel lines','z','coils',1,2,16,n=>'Sea works ×'+(1+n*cableBonus()).toFixed(2),()=>true)]}
 for(const id of ['b','r','h','c']){
  const l=layers[id],unit=l.resource
  const machine=l.buyables[11]
  machine.buyMax=()=>{while(machine.canAfford()&&rankOf(id,11)<20)machine.buy()}
  l.clickables[31]={title:'Buy max',display:()=>machine.title,canClick:()=>machine.canAfford()&&rankOf(id,11)<20,onClick:()=>buyMaxBuyable(id,11)}
  const main=Object.values(l.tabFormat)[0].content
  main.push(['clickable',31])
  const extra=repeat(id,12,{b:'Filter mesh',r:'Spat collectors',h:'Heat recovery',c:'Chart rollers'}[id],id,unit,500,1.08,500,n=>'Flow ×'+(1+n*.002).toFixed(3),()=>rankOf(id,11)>0)
  l.tabFormat.Tuning={unlocked:()=>rankOf(id,11)>0,content:['main-display',extra]}
  for(const tab of Object.values(l.tabFormat))tab.content=tab.content.map(v=>v==='clickables'?['clickables',[1,2]]:v==='buyables'?['buyable',11]:v)

 }
 for(const id of ['wake','choir','haven']){
  const l=layers[id]
  const spool=repeat(id,11,'Message spool','c','charts',10000,1.04,500,n=>'Signal ×'+(1+n*.001).toFixed(3),()=>activePassage(id))
  l.tabFormat.Spools={unlocked:()=>activePassage(id)&&hasUpgrade(id,11),content:[['display-text',()=>format(player.c.points)+' charts'],spool]}
  l.tabFormat.Puzzle.content=l.tabFormat.Puzzle.content.map(v=>v==='clickables'?['clickables',[1,2,3]]:v)
 }
 for(const id of ['b','r','h','c','o','t','d']){
  let last
  for(const key of Object.keys(layers[id].upgrades)){
   const u=layers[id].upgrades[key],before=last,old=u.unlocked
   if(before)u.unlocked=()=>hasUpgrade(id,before)&&(!old||old())
   last=Number(key)
  }
 }
 for(const [id,[title,body]] of Object.entries(keeperNotes)){
  const layer=layers[id]
  layer.infoboxes={...layer.infoboxes,keeper:{title:'Log · '+title,body}}
  const tabs=layer.tabFormat
  if(Array.isArray(tabs))tabs.push(['infobox','keeper'])
  else for(const tab of Object.values(tabs))tab.content.push(['infobox','keeper'])
 }
}
