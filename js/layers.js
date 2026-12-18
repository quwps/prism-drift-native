// Each panel is a TMT layer with a custom tab component.
const routes=['lab','ions','medals','atlas','settings']
const specimenCount=()=>player.lab.run.i+Number(!!player.lab.run.finish)
const toolIDs=[11,12,13]
const tools={}
for(const [j,title] of ['Collector','Reactor','Lens'].entries()){
 tools[toolIDs[j]]={
  title,purchaseLimit:new Decimal(22),
  cost(n){return new Decimal(Math.ceil([12,28,54][j]*1.63**n.toNumber()))},
  effect(n){return n.times([.19,.11,.35][j]).add(1)},
  canAfford(){return !player.lab.run.finish && player.lab.points.gte(price(player.lab.run,j))},
  buy(){
   const state=player.lab.run
   if(!buy(state,j))return
   setBuyableAmount('lab',toolIDs[j],new Decimal(state.levels[j]))
   player.lab.points=new Decimal(state.xp)
  },
  display(){return 'Level '+getBuyableAmount('lab',toolIDs[j])+' · '+price(player.lab.run,j)+' insight'}
 }
}
function driftLayer(name,row,color,extra={}){
 return {name,symbol:name,type:"none",row,color,tooltip:"",layerShown:true,
  startData(){return {unlocked:true,points:new Decimal(0)}},
  tabFormat:['drift-page'],milestonePopups:false,achievementPopups:false,...extra}
}
const controls={}
const labButtons={},ionButtons={}
function bindControl(layer,buttons,id,command,allowed=()=>true){
 controls[command]=[layer,id]
 buttons[id]={title:command,canClick(){return !player.lab.run.finish&&allowed(player.lab.run)},
  onClick(){action(player.lab.run,command);commitBalances()}}
}
bindControl('lab',labButtons,11,'pulse',r=>r.bank>=1)
bindControl('lab',labButtons,12,'clear')
bindControl('lab',labButtons,13,'align',r=>zone(r)>=2)
for(let j=0;j<5;j++)bindControl('lab',labButtons,21+j,'feed-'+j,r=>j<r.feed.length)
for(let j=0;j<3;j++){
 bindControl('lab',labButtons,31+j,'mode-'+j,r=>r.i>=2)
 bindControl('lab',labButtons,41+j,'auto-'+j,r=>r.i>=1&&(j!==2||zone(r)>=2))
 bindControl('lab',labButtons,51+j,'policy-'+j,r=>zone(r)>=1)
 bindControl('ions',ionButtons,11+j,'ion-'+j)
}
bindControl('ions',ionButtons,14,'submit',r=>charge(r)===0&&sum(r.ions)===trial(r)[3])
bindControl('ions',ionButtons,15,'restart')
for(let j=0;j<16;j++)bindControl('ions',ionButtons,21+10*Math.floor(j/4)+j%4,'tile-'+j,r=>j<width(r)**2&&!r.solve.includes(board(r)))
function commitBalances(){
 const r=player.lab.run
 player.points=new Decimal(r.stock)
 player.lab.points=new Decimal(r.xp)
 for(const [j,id] of toolIDs.entries())if(!getBuyableAmount('lab',id).eq(r.levels[j]))setBuyableAmount('lab',id,new Decimal(r.levels[j]))
 player.ions.points=new Decimal(r.trials)
 player.medals.points=new Decimal(r.marks.length)
 player.atlas.points=new Decimal(specimenCount())
}
addLayer('lab',driftLayer('Lab',0,'#65f2d0',{
 resource:'insight',startData(){return {unlocked:true,points:new Decimal(0),run:fresh()}},
 buyables:tools,clickables:labButtons,
 milestones:{
  0:{requirementDescription:'Grow Quartz',effectDescription:'Unlock Autobuy',done:()=>specimenCount()>=1},
  1:{requirementDescription:'Grow Periclase',effectDescription:'Unlock catalysts',done:()=>specimenCount()>=2}
 },
 update(diff){
  const r=player.lab.run
  if(r.finish||diff<=0)return
  // Read the authoritative Decimal balances once per frame. Project to bounded
  // numbers for the event solver so a long absence needs no DOM updates.
  r.stock=player.points.toNumber()
  r.xp=player.lab.points.toNumber()
  r.levels=toolIDs.map(id=>getBuyableAmount('lab',id).toNumber())
  tick(r,diff)
  r.stamp=player.time
  commitBalances()
 }
}))
addLayer('ions',driftLayer('Puzzles',1,'#c1a3ff',{position:0,resource:'neutral groups',branches:['lab'],clickables:ionButtons}))
const awards={}
catalog.forEach((m,k)=>{awards[11+10*Math.floor(k/8)+k%8]={name:m.name,tooltip:'Grow '+m.formula,done:()=>specimenCount()>k}})
addLayer('medals',driftLayer('Medals',1,'#ffda80',{position:1,resource:'medals',branches:['lab'],achievements:awards,
 shouldNotify:()=>player.medals.achievements.length>player.lab.run.marks.length,
 clickables:{11:{title:'Claim medals',canClick:()=>player.medals.achievements.length>player.lab.run.marks.length,
 onClick(){player.lab.run.marks=catalog.map((m,j)=>j).filter(j=>hasAchievement('medals',11+10*Math.floor(j/8)+j%8));commitBalances()}}}
}))
const regions={}
zones.forEach((z,j)=>{regions[j]={requirementDescription:z[0],effectDescription:z[1],done:()=>specimenCount()>=(j+1)*8}})
addLayer('atlas',driftLayer('Atlas',2,'#97cdff',{resource:'specimens',branches:['ions','medals'],milestones:regions}))
addLayer('settings',driftLayer('Settings','side','#acb6e8',{}))
function dispatchDrift(command){
 updateTemp()
 if(command.startsWith('buy-'))buyBuyable('lab',toolIDs[+command.slice(4)])
 else if(command==='claim')clickClickable('medals',11)
 else if(controls[command])clickClickable(...controls[command])
}
