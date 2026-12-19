const seams=[
 ['Foam','Quartz Calcite Halite Gypsum Talc Fluorite Apatite Topaz'],
 ['Tidepools','Sylvite Barite Celestine Selenite Aragonite Dolomite Brucite Magnesite'],
 ['Copper Steps','Malachite Azurite Cuprite Bornite Chalcocite Chalcopyrite Chrysocolla Dioptase'],
 ['Black Pier','Magnetite Hematite Ilmenite Goethite Pyrite Marcasite Siderite Chromite'],
 ['Glasshouse','Beryl Tourmaline Zircon Spinel Titanite Corundum Diaspore Kyanite'],
 ['Orchard','Olivine Epidote Jadeite Serpentine Tremolite Actinolite Chlorite Prehnite'],
 ['Beacon','Cinnabar Realgar Orpiment Wulfenite Vanadinite Crocoite Rutile Rhodonite'],
 ['Rain Vault','Sodalite Lazurite Labradorite Albite Orthoclase Microcline Anorthite Nepheline'],
 ['Keel','Galena Sphalerite Stibnite Bismuth Molybdenite Cassiterite Scheelite Wolframite'],
 ['Violet Deep','Lepidolite Muscovite Biotite Phlogopite Spodumene Sugilite Charoite Dumortierite'],
 ['Daybreak','Gold Silver Platinum Copper Sulfur Diamond Graphite Moissanite'],
 ['Bell Tower','Andalusite Sillimanite Cordierite Scapolite Enstatite Diopside Cristobalite Tridymite']
]
const stones=seams.flatMap(x=>x[1].split(' '))
function found(){return player.survey.sea?96:player.survey.count}
function medalAt(i){return 11+10*Math.floor(i/3)+i%3}
function earned(n){return hasAchievement('a',medalAt(n-1))}
const crystal=i=>'resources/soundings/'+i+'.png'
function portrait(i){
 return '<img class="specimen" alt="'+stones[i]+'" src="'+crystal(i)+'"><h2>'+stones[i]+'</h2><br>'+seams[Math.floor(i/8)][0]
}
const D=n=>new Decimal(n)
const line=fn=>['display-text',fn]
const unlockedData=()=>({unlocked:true,points:D(0)})
const lensCount=()=>getBuyableAmount('q',11)
// An early windfall cannot purchase every drill level at once.
function drillLimit(){
 if(earned(96))return 999
 return 2+Math.floor(found()/2)
}
function quarryHint(){
 if(!hasUpgrade('q',11))return 'Buy Wash pan for 8 grit to open three new tools.'
 if(!hasUpgrade('q',22))return 'Chisel + Sluice unlock the Mill. Cuts keep upgrades and growth.'
 if(!hasUpgrade('f',11))return 'Spend your first facet on Refraction in F.'
 if(!hasUpgrade('f',12))return 'Buy Rain wheel for 6 facets in F to automate facet production.'
 return nextLicense()
}
function strikeKey(i){
 const names=['Left','Center','Right']
 return {title:names[i],display:()=>player.q.vein===i?'◆ Strike':'◇',
  style:()=>player.q.vein===i?{background:'#ffd87b',color:'#162336'}:{background:'#20364d',color:'#bbd2e3'},
  canClick:()=>player.survey.count<96,
  onClick(){
   const q=player.q
   if(q.vein!==i){q.combo=0;q.feedback='Miss · follow the gold diamond';return}
   q.combo++;q.strikes++
   if(orbitOpen()){
    const x=X()
    x.points=x.points.add(orbitRate().mul((1+Math.min(9,q.combo)/3)*(x.action?2:1))).min(capLight())
   }
   q.vein=(i+1+Math.floor(Math.random()*2))%3
   const strength=Math.min(5,q.combo)
   const dust=D(2+strength)
   player.points=player.points.add(dust);q.points=q.points.add(dust);q.total=q.total.add(dust)
   const amount=activeWork((X().action>=2?1.25:1)*(.2+.06*strength)*(hasUpgrade('q',21)?2:1))
   q.feedback='+'+dust+' dust and grit · +'+amount+' growth'
   chime(4+strength)
  }}
}
addLayer('q',{
 name:'Quarry',symbol:'Q',row:0,color:'#64e7ce',resource:'grit',type:'none',
 startData:()=>({...unlockedData(),auto:false,vein:0,combo:0,strikes:0,feedback:'Match the bright seam to mine dust and grow the crystal.'}),layerShown:true,
 // Keep the geological record through every prestige.
 doReset(){layerDataReset('q',['total','milestones','auto','upgrades','strikes'])},
 update(dt){
  const boosted=Math.min(dt,player.g.surge)
  const base=player.g.surge>0?tmp.pointGen.div(3):tmp.pointGen
  addWork(workRate(tmp.pointGen)*boosted+workRate(base)*(dt-boosted))
  // Split offline ticks at the end of a timed chord. TMT has credited the whole tick.
  const expired=player.g.surge>0 ? Math.max(0,dt-player.g.surge) : 0
  const excess=tmp.pointGen.mul(expired*2/3)
  player.points=player.points.sub(excess).max(0)
  const mined=tmp.pointGen.mul(dt).sub(excess)
  player.q.total=player.q.total.add(mined)
  player.q.points=player.q.points.add(mined)
 },
 automate(){if(hasMilestone('f',1)&&player.q.auto&&layers.q.buyables[11].canAfford())buyBuyable('q',11)},
 buyables:{11:{
  title:'Diamond bit',purchaseLimit:()=>D(drillLimit()),unlocked:()=>hasUpgrade('q',11),cost:x=>D(14).mul(Decimal.pow(2,x)),
  display(){if(lensCount().gte(drillLimit()))return 'Reach '+Math.min(96,2*(Math.floor(found()/2)+1))+' minerals for the next bit.';return 'Dust ×'+lensCount().add(1)+'<br>Next bit · '+format(this.cost())+' grit'},
  canAfford(){return lensCount().lt(drillLimit())&&player.q.points.gte(this.cost())},
  buy(){player.q.points=player.q.points.sub(this.cost());addBuyables('q',11,D(1))}
 }},
 upgrades:{
  11:{title:'Wash pan',description:'Restore full speed and double dust. Unlock bits, Sluice and Chisel.',cost:D(8)},
  12:{title:'Sluice',unlocked:()=>hasUpgrade('q',11),description:'Dust ×3. Combine with Chisel for a Mill.',cost:D(55)},
  21:{title:'Chisel',unlocked:()=>hasUpgrade('q',11),description:'Double strike growth. Unlock the Mill with Sluice.',cost:D(18)},
  22:{title:'Mill',unlocked:()=>hasUpgrade('q',12)&&hasUpgrade('q',21),description:'+50% idle crystal growth.',cost:D(150)},
  31:{title:'Polishing paste',unlocked:()=>earned(1)&&hasUpgrade('q',22),description:'Lap wheel adds 5% growth on a hit.',cost:D(450)}
 },
 clickables:{
  11:strikeKey(0),12: strikeKey(1),13: strikeKey(2),
  21:{title:'Cut facets',display:()=>player.points.lt(60)?Math.floor(player.points.toNumber())+' / 60 dust':'Gain '+formatWhole(tmp.f.resetGain)+' · clears dust, grit and bits',
   canClick:()=>player.points.gte(60),onClick(){updateTemp();doReset('f');visit('f')}},
  22:{title:'Lap wheel',display:()=>hasUpgrade('q',31)?'+5% on hit':'+2% on hit',canClick:()=>true,onClick(){visit('wheel')}}
 },
 milestones:Object.fromEntries(seams.map(([name],i)=>[i,{
  requirementDescription:name+' · '+8*(i+1)+' finds',
  effectDescription:()=>shoreLog[i],
  done:()=>found()>=8*(i+1)
 }])),
 tabFormat:{
  Dig:{content:[
   line(()=>surveyPanel()),
   line(()=>player.q.feedback+' · Chain '+player.q.combo),
   ['clickables',[1]],
   line(()=>formatWhole(player.q.points)+' grit · '+formatWhole(player.points)+' dust · '+formatWhole(player.f.points)+' facets'),
   ['clickables',[2]],line(()=>quarryHint()),
   line(()=>orbitOpen()?'<div class="orbitLink">X · Orrery · '+format(X().points)+' light · '+routeNames[X().stage]+'</div>':'Wash pan opens the Orrery and your journal.'),
   'upgrades','buyables',line(()=>'+4.17% base production per mineral. Earn 12 stars and collect all 96 to open Charts.')
  ]},
  Seams:{content:['milestones']}
 }
})
addLayer('f',{
 name:'Lapidary',symbol:'F',row:1,position:0,color:'#ffc879',branches:[['q','#6fcfc4',7]],
 type:'normal',resource:'facets',baseResource:'dust',baseAmount:()=>player.points,
 requires:D(60),exponent:.5,startData:unlockedData,layerShown:()=>player.points.gte(60)||player.f.total.gt(0)||found()>=1,
 gainMult:()=>D(hasChallenge('g',12)?2:1).mul(hasUpgrade('r',12)?2:1),gainExp:()=>D(1),
 passiveGeneration:()=>hasMilestone('o',1) ? .2 : (hasUpgrade('f',12) ? .025 : 0),
 milestones:{
  0:{requirementDescription:'3 total facets',effectDescription:'Open the tuning fork.',done:()=>player.f.total.gte(3)},
  1:{requirementDescription:'8 total facets',effectDescription:'Automatic diamond bits',done:()=>player.f.total.gte(8),toggles:[['q','auto']]}
 },
 upgrades:{
  11:{title:'Refraction',description:'Dust ×4. Unlock Rain wheel.',cost:D(1)},
  12:{title:'Rain wheel',unlocked:()=>hasUpgrade('f',11),description:'Earn 2.5% of reset gain per second.',cost:D(6)},
  21:{title:'Facet focus',unlocked:()=>hasUpgrade('f',12)&&earned(3),description:'Increase idle growth by 25%.',cost:D(12)}
 },
 tabFormat:['main-display','prestige-button','resource-display',
 line(()=>nextLicense()),line(()=>'Cutting clears dust, grit and bits. Keep upgrades and crystal growth. Total facets multiply dust by '+format(player.f.total.add(1).sqrt())+'. Raise a star with 40 facets after 8 minerals.'),'milestones','upgrades']
})
addLayer('o',{
 name:'Observatory',symbol:'O',row:2,color:'#acacff',branches:[['f','#ffcd89',7],['g','#f5bdda',7]],
 type:'normal',resource:'stars',baseResource:'facets',baseAmount:()=>player.f.points,
 requires:D(40),softcap:D(8),softcapPower:D(.12),exponent:.6,startData:unlockedData,layerShown:()=>found()>=8,
 gainMult:()=>D(hasUpgrade('h',12)?1.5:1),gainExp:()=>D(1),
 milestones:{
  0:{requirementDescription:'1 star',effectDescription:'Open the Foundry once you have 24 minerals.',done:()=>player.o.total.gte(1)},
  1:{requirementDescription:'4 stars',effectDescription:'Recover a fifth of your facet gain each second.',done:()=>player.o.total.gte(4)}
 },
 upgrades:{
  11:{title:'Sun mirror',unlocked:()=>earned(12),description:'Dust ×8',cost:D(2)},
  12:{title:'Bell rope',unlocked:()=>earned(16),description:'Double instrument payouts.',cost:D(4)}
 },
 tabFormat:['main-display','prestige-button','resource-display',
 line(()=>nextLicense()),line(()=>'Star gains soften after 8 per reset. Raising stars resets facets, grit and bits. Instruments and the archive survive. '+formatWhole(player.o.total)+' lifetime stars · ×'+format(player.o.total.add(1).pow(1.6))+' production.'),
 'milestones','upgrades']
})
let resonator
function chime(n){
 if(!player.g.sound||!window.AudioContext)return
 resonator??=new AudioContext()
 resonator.resume()
 const tone=resonator.createOscillator(),volume=resonator.createGain(),now=resonator.currentTime
 tone.frequency.value=220*Math.pow(2,n/12)
 volume.gain.setValueAtTime(.045*player.g.volume,now)
 volume.gain.exponentialRampToValueAtTime(.0001,now+.65)
 tone.connect(volume).connect(resonator.destination)
 tone.start();tone.stop(now+.7)
}
function reward(){
 activeWork(3)
 addPoints('g',D(hasUpgrade('o',12)?2:1))
 player.g.surge=30
 chime(19)
}
const dial=()=>Math.floor(player.g.phase)
const pitch=()=>[2,5,3,1,4][player.g.hits%5]
const recipe=()=>[10,11,12,13,14,15][player.g.pours%6]
function pour(n){
 return {title:'Pour '+n,unlocked:()=>found()>=8,
  canClick:()=>!inChallenge('g',11),
  onClick(){
   const g=player.g
   g.load+=n
   if(g.load===recipe()){g.pours++;g.unbroken++;g.load=0;reward()}
   else if(g.load>recipe()){g.load=0;chime(0)}
   else chime(n)
  }}
}
addLayer('g',{
 name:'Instruments',symbol:'I',position:1,row:1,color:'#f9a1c3',branches:[['q','#6fcfc4',7]],
 type:'none',resource:'chords',startData:()=>({...unlockedData(),sound:false,volume:2,phase:0,hits:0,unbroken:0,pours:0,load:0,surge:0,streak:0,baseline:0}),
 doReset(){},layerShown:()=>hasMilestone('f',0)||found()>=8,
 update(dt){
  player.g.phase=(player.g.phase+dt*1.5)%7
  player.g.surge=Math.max(0,player.g.surge-dt)
 },
 clickables:{
  11:{title:'Strike',display:()=> 'Hit '+pitch()+' · streak '+player.g.streak,
   canClick:()=>!inChallenge('g',12),
   onClick(){
    const g=player.g
    if(dial()===pitch()){g.hits++;g.unbroken=0;g.streak++;reward()}
    else {g.streak=0;chime(3)}
   }},
  12:{title:'Bell',display:()=>player.g.sound?'Audio on':'Audio off',canClick:()=>true,
   onClick(){player.g.sound=!player.g.sound;chime(12)}},
  23:{title:'Volume',display:()=>['','Low','Medium','High'][player.g.volume],canClick:()=>true,onClick(){player.g.volume=player.g.volume%3+1;chime(5)}},
  21:pour(2),22:pour(5)
 },
 challenges:{
  11:{name:'Still water',challengeDescription:'Quarry tools and pouring are disabled.',
   goalDescription:'Strike three correct notes in a row.',rewardDescription:'Double dust.',
   onEnter(){player.g.streak=0},canComplete:()=>player.g.streak>=3},
  12:{name:'Deaf current',unlocked:()=>found()>=24,
   challengeDescription:'No strikes or total facet bonus.',goalDescription:'Pour four exact batches.',
   rewardDescription:'Double facet gain.',
   onEnter(){player.g.baseline=player.g.pours;player.g.load=0},
   canComplete:()=>player.g.pours-player.g.baseline>=4}
 },
 tabFormat:['main-display',line(()=>'Permanent ×'+format(player.g.points.add(1).pow(.35))+' dust · triple production for '+Math.ceil(player.g.surge)+'s'),
 'blank',line(()=>'<div class="scale">'+Array.from({length:7},(_,i)=>'<b class="'+(i===dial()?'lit ':'')+(i===pitch()?'target':'')+'">'+i+'</b>').join('')+'</div>'),
 line(()=>found()<8?'Match the highlighted note. Find 8 minerals for casting.':'Pour exactly '+recipe()+' units · '+player.g.load+' filled · '+player.g.pours+' casts. Excess spills.'),
 'clickables',line(()=>inChallenge('g',12)?(player.g.pours-player.g.baseline)+' / 4 batches':'Trials end on prestige.'),'challenges']
})
const cabinet={}
stones.forEach((name,i)=>{
 cabinet[11+10*Math.floor(i/3)+i%3]={
  name,done:()=>found()>i,image:crystal(i),tooltip:seams[Math.floor(i/8)][0]+' · Find '+(i+1),
  unlocked:()=>found()>i
 }
})
for(const [id,name,test,img] of [[331,'Perfect pitch',()=>player.g.streak>=5,96],[332,'Low tide',()=>player.g.unbroken>=6,97]]){
 cabinet[id]={name,image:'resources/minerals/'+img+'.svg',done:test,unlocked:()=>hasAchievement('a',id)}
}
const logs=[
 [1,'The buoy','The first quartz chip ticks inside your palm.','A call sign flashes through the salt. It belongs to a station under the reef.'],
 [8,'Glass lungs','A pump coughs awake at the eighth find.','Pour a seal for the bell chamber. The next breath is yours.'],
 [24,'The diver','Someone has left wet footprints inside the sealed station.','You follow them up a ladder into open sea.'],
 [48,'False stars','Through the flooded lens, every star has a price stamped on its rim.','They are the lamps of a city. Each cut facet lifts it a little.'],
 [80,'The rope','The diver passes you a rope spun from native gold.','Your gloves match. The other end is tied to tomorrow.'],
 [96,'The answer','Tridymite fills the last gap in the bell.','Twelve stars can carry the signal home. The voice on the buoy is yours.']
]
const reels={}
logs.forEach(([n,title],i)=>reels[11+10*Math.floor(i/2)+i%2]={
 title,display:()=>n+' finds',unlocked:()=>found()>=n,canClick:()=>true,
 onClick(){player.a.reel=i;player.a.frame=0}
})
reels[41]={title:'Continue',unlocked:()=>player.a.reel>=0,canClick:()=>true,
 onClick(){if(++player.a.frame>1)player.a.reel=-1}}
reels[42]={title:'Skip',unlocked:()=>player.a.reel>=0,canClick:()=>true,onClick(){player.a.reel=-1}}
addLayer('a',{
 name:'Archive',symbol:'A',color:'#90ceff',type:'none',row:0,position:1,branches:[['q','#6fcfc4',7]],
 startData:()=>({...unlockedData(),reel:-1,frame:0}),doReset(){},layerShown:()=>found()>0,
 achievements:cabinet,achievementPopups:false,clickables:reels,
 tabFormat:{
  Logbook:{content:[line(()=>{
   const a=player.a,entry=logs[a.reel]
   return entry?portrait(entry[0]-1)+'<p class="caption">'+entry[a.frame+2]+'</p>':'Choose a recovered transmission. New logs arrive at 1, 8, 24, 48, 80 and 96 finds.'
  }),'clickables']},
  Minerals:{content:[line(()=>found()+' / 96 recovered'),'achievements']}
 }
})
