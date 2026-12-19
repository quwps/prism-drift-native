// Tide Engine. All balances and purchases belong to the native layer.
const engineLevel=id=>getBuyableAmount('e',id)
function tidePower(){
 const p=player.e
 return p.points.add(1).log10().min(12).mul(.12)
  .add(hasAchievement('e',11)?.15:0).add(hasAchievement('e',12)?.2:0)
  .add(hasAchievement('e',13)?.25:0).add(1)
}
function tideRoute(marine){
 return player.e.marine===marine?tidePower():new Decimal(1)
}
function pressureRate(){
 return engineLevel(11).mul(Decimal.pow(1.65,engineLevel(12)))
 .mul(player.e.plates.add(1).sqrt()).mul(hasUpgrade('e',11)?3:1)
 .mul(hasUpgrade('e',12)?player.g.points.add(1).log10().min(5).add(1):1)
}
function plateYield(){
 return player.e.points.div(5000).sqrt().floor()
}
function enginePart(id,title,currency,base,ratio){
 const wallet=()=>player[currency]
 const unit=currency==='b'?'brine':'pressure'
 const cost=()=>Decimal.pow(ratio,engineLevel(id)).mul(base).ceil()
 return {title,purchaseLimit:new Decimal(30),cost:()=>cost(),
  unlocked:()=>id===11||engineLevel(11).gt(0),
  display:()=>formatWhole(engineLevel(id))+' / 30<br>'+(id===11?'+1 base pressure/s':'×1.65 production')+'<br>'+(engineLevel(id).gte(30)?'Complete':formatWhole(cost())+' '+unit),
  canAfford:()=>wallet().points.gte(cost())&&engineLevel(id).lt(30),
  buy(){
   do{
    if(!this.canAfford())break
    wallet().points=wallet().points.sub(cost())
    addBuyables('e',id,new Decimal(1))
   }while(player.e.bulk)
  }}
}
function stampPlates(){
 const gain=plateYield(),p=player.e
 if(gain.lt(1))return
 if(!confirm('Stamp '+formatWhole(gain)+' plates? Drain all pressure and remove both machine rows. Keep upgrades, plates and other layers.'))return
 p.plates=p.plates.add(gain)
 p.points=new Decimal(0)
 for(const id of [11,12])setBuyableAmount('e',id,new Decimal(0))
 chime(7)
}
addLayer('e',{
 name:'Tide Engine',symbol:'E',color:'#83caff',row:1,position:2,branches:['b'],
 type:'none',resource:'pressure',layerShown:()=>found()>=24,doReset(){},
 startData:()=>({unlocked:true,points:new Decimal(0),plates:new Decimal(0),bulk:false,marine:false,auto:false,fit:false}),
 update(dt){player.e.points=player.e.points.add(pressureRate().mul(dt))},
 automate(){
  if(hasMilestone('e',0)&&player.e.auto)buyBuyable('e',11)
  if(hasMilestone('e',1)&&player.e.fit){
   for(const id of [11,12,21])if(!hasUpgrade('e',id)){buyUpg('e',id);break}
  }
 },
 buyables:{11:enginePart(11,'Impeller','b',60,2),12:enginePart(12,'Turbine','e',120,2.6)},
 upgrades:{
  11:{title:'Closed loop',cost:new Decimal(600),description:'Triple pressure production.'},
  12:{title:'Bellows',cost:new Decimal(2400),unlocked:()=>hasUpgrade('e',11),
   description:'Chords amplify pressure up to ×6.',effectDisplay:()=>'×'+format(player.g.points.add(1).log10().min(5).add(1))},
  21:{title:'Mail chute',cost:new Decimal(25000),unlocked:()=>hasUpgrade('e',12)&&player.t.lit,
   description:'Send plates with the mail. Each adds 1% signal up to +30%.'}
 },
 clickables:{
  11:{title:'Quantity',display:()=>player.e.bulk?'Buy max':'Buy one',canClick:()=>true,onClick(){player.e.bulk=!player.e.bulk}},
  12:{title:'Divert power',display:()=>player.e.marine?'Sea works → Dust':'Dust → Sea works',canClick:()=>true,onClick(){player.e.marine=!player.e.marine}},
  21:{title:'Stamp plates',display:()=>formatWhole(plateYield())+' available · Next at '+formatWhole(plateYield().add(1).pow(2).mul(5000))+' pressure<br>Clears pressure and machines only',
   canClick:()=>plateYield().gt(0),onClick:stampPlates}
 },
 milestones:{
  0:{requirementDescription:'1 plate',effectDescription:'Auto impellers spend brine using your quantity setting.',done:()=>player.e.plates.gte(1),toggles:[['e','auto']]},
  1:{requirementDescription:'5 plates',effectDescription:'Auto fitting buys permanent engine upgrades with pressure.',done:()=>player.e.plates.gte(5),toggles:[['e','fit']]}
 },
 achievements:{
  11:{name:'Full steam',tooltip:'Run five turbines. +0.15 to routed power.',done:()=>engineLevel(12).gte(5)},
  12:{name:'Dry dock',tooltip:'Own plates with no machines. +0.20 to routed power.',done:()=>player.e.plates.gt(0)&&engineLevel(11).eq(0)},
  13:{name:'Night watch',tooltip:'Route power to sea with a plate and four completed Crossings. +0.25 to routed power.',done:()=>player.e.plates.gt(0)&&player.e.marine&&crossings()===4}
 },
 tabFormat:{
  Engine:{content:['main-display',['display-text',()=>'<div class="boardnote">+'+format(pressureRate())+' pressure/s · '+format(player.b.points)+' brine<br>×'+format(tidePower())+' '+(player.e.marine?'sea works':'dust')+' · '+formatWhole(player.e.plates)+' plates (×'+format(player.e.plates.add(1).sqrt())+' pressure)<p>The diver left a diagram inside the bell. Feed brine to the impellers. Bank pressure for power or stamp it into permanent plates.</p></div>'],
   ['clickables',[1]],'buyables',['clickables',[2]],'upgrades']},
  Crew:{content:['milestones','achievements']}
 }
})
