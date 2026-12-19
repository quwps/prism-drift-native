// Crystal work carries across finds. Production and actions both contribute.
const shoreLog=[
 'A woman on the buoy asks you to keep the glass dry. Her voice sounds like yours.',
 'Inside a salt cube you find the brass key to the bell rope.',
 'The copper wires carry a pulse. Brine works can trace it.',
 'A black compass points through the floorboards.',
 'The first silvered pane reflects a ship that is not in port.',
 'A pearl diver knocks three times beneath the ice.',
 'The signal burns through the paper. The scorch marks spell HOME.',
 'Someone has strung pearls along the route back to the station.',
 'A lead weight comes up lighter than the rope that holds it.',
 'The mist clears for a moment. Six other harbors lie beyond the light.',
 'The diver gives you her gloves. Your initials are stitched inside.',
 'The last stone fits the bell. With twelve stars, open Charts and raise the Beacon.'
]
const tides=[
 ['Foam','The buoy ticks once a minute. A second clock answers from below the reef.'],
 ['Undertow','The beacon has lifted a drowned post office. Each crystal holds a letter written in reverse.'],
 ['Salt Mirror','On the far bank, your reflection is unloading mail. She has waited thirty years for the last address.'],
 ['Night Orchard','Seed lanterns grow on the wrecks. Their roots run through the letters into the sea.'],
 ['Copper Rain','The orchard hums when the rain strikes it. Below the roots a city is trying to sing.'],
 ['Starless Sound','A ship without a shadow drifts alongside. In its log every sailor has your name.'],
 ['Homewater','Six captains wait on the quay. Each remembers a different ending. The last crystal will tell them which shore is real.']
]
const passageIds=['wake','choir','haven']
const passageFor=n=>passageIds[Math.floor((n-1)/2)]
function crystalGoal(sea,i){
 if(!sea&&i<8)return [1500,3500,6000,10000,14000,19000,22000,26000][i]
 const hardness=[1,.92,1.08,1.04,.96,1.14,.86,1][i%8]
 return Math.round(hardness*(sea?90000+sea*3420+i*135:30000+1150*i))
}
function workRate(dust){
 // Diminishing returns keep the late dust multipliers useful without skipping entire seas.
 return (.7+1.6*dust.add(1).div(1.5).max(1).log10().toNumber())*(hasUpgrade('q',22)?1.15:1)*(hasUpgrade('f',21)?1.15:1)
}
const facetIndex=(n,i)=>(i*[1,5,7,11,13,17,19][n]+n*13)%96
const piece=(n,i)=>n*96+facetIndex(n,i)
const jewelName=(n,i)=>(n?tides[n][0]+' ':'')+stones[facetIndex(n,i)]
function addWork(amount){
 const s=player.survey
 if(s.sea>6||s.count>=96||!Number.isFinite(amount)||amount<=0)return
 s.work+=amount
 while(s.count<96&&s.work>=crystalGoal(s.sea,s.count)){
  s.work-=crystalGoal(s.sea,s.count++)
  needCanvasUpdate=true
 }
 if(s.count===96)s.work=0
}
function activeWork(percent){
 const {sea,count}=player.survey
 if(count>=96)return 0
 const amount=Math.ceil(crystalGoal(sea,count)*percent/100)
 addWork(amount)
 return amount
}
function newSea(){
 const s=player.survey
 s.sea++;s.count=s.sea===7?96:0;s.work=0
 needCanvasUpdate=true
}
function surveyTitle(){
 const {sea,count}=player.survey
 return sea>6?'All seven harbors restored':tides[sea][0]+' · '+count+' / 96 · Voyage '+(sea+1)+' of 7'
}
function surveyClock(){
 const {sea,count,work}=player.survey
 if(sea>6)return '672 crystals complete'
 if(count===96)return sea?'Return to '+layers[passageFor(sea)].name+' to sail':firstVoyage()?'Ignite the Beacon':'Raise 12 lifetime stars'
 return jewelName(sea,count)+' · '+(100*work/crystalGoal(sea,count)).toFixed(1)+'%'
}
const licenses=[[1,'Polishing paste'],[2,'Higher drill limit'],[3,'Facet focus'],[8,'Observatory'],[12,'Sun mirror'],[16,'Bell rope'],[24,'Brine works'],[28,'Intake'],[36,'Organ pipes'],[40,'Silvering'],[56,'Solar oven'],[60,'Reef'],[64,'Nacre'],[72,'Pearl eye'],[88,'Resin'],[96,'Charts with 12 stars']]
function nextLicense(){
 const next=licenses.find(([n])=>!earned(n))
 return next?'Next · Earn '+stones[next[0]-1]+' (#'+next[0]+') for '+next[1]:surveyClock()
}
function surveyPanel(){
 const {sea,count,work}=player.survey
 if(sea>6)return '<h2>All seven harbors restored</h2>'
 const i=Math.min(count,95),span=crystalGoal(sea,i)
 const story=sea===0?(count<8?tides[0][1]:shoreLog[Math.floor(count/8)-1]):chapterText(sea)
 return '<div class="survey"><small>'+surveyTitle()+'</small><img class="specimen" alt="" src="'+crystal(piece(sea,i))+'"><h2>'+jewelName(sea,i)+'</h2>'+
 '<progress max="'+span+'" value="'+(count===96?span:work)+'"></progress>'+
 (count===96?'Collection complete':formatWhole(work)+' / '+formatWhole(span)+' growth · +'+format(workRate(tmp.pointGen))+'/s')+'<p>'+story+'</p></div>'
}
const fieldLine=fn=>['display-text',fn]
const emblem=(name,label)=>'<img class="emblem" alt="" src="resources/field/'+name+'.svg"><span>'+label+'</span>'
const fieldTabs=['Achievements','Secret achievements','Challenges','Puzzles']
function visit(id,sub){
 showTab(id)
 if(sub){player.subtabs[id].mainTabs=sub;updateTabFormats()}
 needCanvasUpdate=true
}
function fieldEntry(i){
 return {title:emblem(['awards','secrets','trials','games'][i],fieldTabs[i]),canClick:()=>true,onClick(){openAlbum();visit('journal',fieldTabs[i])}}
}
const milestonesOfSea=[8,40,80]
const awardsAt=(n,k)=>10*n+1+k
const ranks=['First watch','Deep watch','Last watch']
const journalAwards={}
for(let n=1;n<=6;n++)milestonesOfSea.forEach((goal,k)=>{
 journalAwards[awardsAt(n,k)]={name:tides[n][0]+' · '+ranks[k],
  done:()=>player.survey.sea>n||player.survey.sea===n&&player.survey.count>=goal}
})
const hiddenFinds=[
 ['a',331,'Perfect pitch','Strike five correct notes without a miss.'],
 ['a',332,'Low tide','Cast six batches between successful strikes.'],
 ['journal',71,'Clear water','Complete ten valve boards.'],
 ['journal',72,'Below the keel','Reach depth eight without surfacing.'],
 ['journal',73,'Cartographer','Chart twelve routes at the Helm.'],
 ['journal',81,'One more light','Sustain a chord surge while the Beacon is lit.'],
 ['journal',82,'Second voice','Win ten post-Beacon games.'],
 ['journal',83,'Unbroken line','Solve all six passage trials.'],
 ['journal',91,'Mirror finish','Polish five stones in a row without a miss.']
]
;[()=>player.b.wins>=10,()=>player.r.depth===8,()=>player.c.maps>=12,
 ()=>player.t.lit&&player.g.surge>0,()=>passageIds.reduce((a,id)=>a+player[id].wins,0)>=10,
 ()=>passageIds.every(id=>hasChallenge(id,11)&&hasChallenge(id,12)),()=>player.wheel.streak>=5
].forEach((done,i)=>{
 const [,id,name]=hiddenFinds[i+2]
 journalAwards[id]={name,done}
})
function card(img,head,detail){
 return '<div class="ledger"><img alt="" src="'+img+'"><div><strong>'+head+'</strong><br>'+detail+'</div></div>'
}
function openAlbum(){
 const {sea,count}=player.survey
 player.journal.album=Math.min(sea,6)
 player.journal.page=Math.floor(Math.max(0,count-1)/8)
}
function galleryPage(step){
 const j=player.journal
 const page=j.album*12+j.page+step
 j.album=Math.floor(page/12);j.page=page%12
}
function lastPage(){
 const {sea,count}=player.survey
 return Math.min(83,sea*12+Math.floor(Math.max(0,count-1)/8))
}
function awardList(){
 const {album:n,page}=player.journal
 const count=n<player.survey.sea?96:player.survey.count
 let html=(orbitOpen()?'<p>Orrery · '+(stageAt(1)?'✓ First orbit':'Ascend a ring')+' · Unlock Bridge</p>':'')+(found()>=24?'<p>Tide Engine · '+player.e.achievements.length+' / 3 records in E → Crew</p>':'')+'<h2>'+tides[n][0]+' · '+count+' / 96</h2><p>Collection '+(n+1)+' · Page '+(page+1)+' of 12</p>'
 if(n>0)milestonesOfSea.forEach((goal,k)=>{
  const key=awardsAt(n,k)
  html+=card(crystal(piece(n,goal-1)),journalAwards[key].name,(hasAchievement('journal',key)?'Earned':'Find '+goal+' / 96')+' · '+plans[n][k])
 })
 for(let i=page*8;i<page*8+8;i++){
  const unlock=!n&&licenses.find(([k])=>k===i+1)
  html+=card(crystal(piece(n,i)),(i+1)+' · '+jewelName(n,i),(count>i?'Earned':count===i?'Growing':'Upcoming')+' · '+formatWhole(crystalGoal(n,i))+' growth'+(unlock?' · '+unlock[1]:''))
 }
 return html
}
function secretList(){
 const total=hiddenFinds.filter(([l,k])=>hasAchievement(l,k)).length
 return '<p>'+(X().secret?'Echo · +20% light':'Echo · Sweep the cipher from dawn to dusk.')+'</p><h2>'+total+' / '+hiddenFinds.length+' secrets</h2>'+hiddenFinds.map(([l,k,name,text],i)=>hasAchievement(l,k)?
 card(crystal(30+i*7),name,text):card('resources/field/secrets.svg','Unknown '+(i+1),'Hidden until discovered')).join('')
}
const activities=[
 ['wheel',null,'Lap wheel','Start'],
 ['g',null,'Bell & casting','3 facets or 8 finds'],['b','Valves','Valves','24 finds'],
 ['r','Dive','Dive','60 finds'],['h','Kiln','Kiln','24 finds + a star'],['c','Helm','Helm','96 finds + 12 stars'],
 ['wake','Puzzle','Letter press','Light the Beacon'],['choir','Puzzle','Chimes','Voyage 4'],
 ['haven','Puzzle','Moorings','Voyage 6']
]
const trialLinks=[
 ['g',null,'Instrument trials','3 facets or 8 finds'],['d','Trials','Crossings','96 finds + 12 stars'],
 ...activities.slice(6).map(([l,,name,goal])=>[l,'Trials',name,goal])
]
const fieldLinks={
 31:{title:'Previous',canClick:()=>player.journal.album+player.journal.page>0,onClick(){galleryPage(-1)}},
 32:{title:'Current',canClick:()=>true,onClick:openAlbum},
 33:{title:'Next',canClick:()=>player.journal.album*12+player.journal.page<lastPage(),onClick(){galleryPage(1)}}
}
function links(rows,base,img){
 return rows.map(([id,sub,name,goal],i)=>{
  const key=base+i
  fieldLinks[key]={title:emblem(img==='games'?id:'trial-'+id,name),display:()=>tmp[id].layerShown?'Open':goal,
   canClick:()=>!!tmp[id].layerShown,onClick(){visit(id,sub)}}
  return ['clickable',key]
 })
}
function linkGrid(rows,base,img){
 const buttons=links(rows,base,img),grid=[]
 while(buttons.length)grid.push(['row',buttons.splice(0,2)])
 return grid
}
fieldLinks[42]={title:'Cable House',display:()=>player.z.boards+' boards · '+(hasChallenge('z',11)?'Fuse cleared':'Circuit'),unlocked:()=>hasPort('z'),canClick:()=>true,onClick(){visit('z','Circuit')}}
fieldLinks[41]={title:'Orrery · Trials',display:()=>stageAt(2)?'Cipher and arc trials':'Reach Horizon',canClick:()=>stageAt(2),onClick(){visit('x','Trials')}}
addLayer('journal',{
 name:'Field journal',row:'records',type:'none',layerShown:false,color:'#a4e8d8',
 startData:()=>({unlocked:true,points:new Decimal(0),album:0,page:0}),achievementPopups:false,
 achievements:journalAwards,clickables:fieldLinks,
 tabFormat:{
  Achievements:{unlocked:()=>dockOpen(0),content:[fieldLine(()=>nextLicense()),['row',[['clickable',31],['clickable',32],['clickable',33]]],fieldLine(awardList)]},
  'Secret achievements':{unlocked:()=>dockOpen(1),content:[fieldLine(secretList)]},
  Challenges:{unlocked:()=>dockOpen(2),content:[['row',[['clickable',41],['clickable',42]]],fieldLine(()=>'<h2>'+[...trialLinks].reduce((n,[l])=>n+Object.values(player[l].challenges).filter(x=>x>0).length,0)+' / 12 trials complete</h2>'),...linkGrid(trialLinks,11,'trials')]},
  Puzzles:{unlocked:()=>dockOpen(3),content:[['row',[['clickable',41],['clickable',42]]],fieldLine(()=>'Choose an activity. Locked cards show the next requirement.'),...linkGrid(activities,21,'games')]}
 }
})

// Letters, harmonics and passengers are the three prestige currencies.
const plans=[
 [],
 ['Ink sieve','Tide stamp','Dispatch the letters'],
 ['Mirror press','Return address','Seal the reflection'],
 ['Seed cradle','Reed organ','Wake the orchard'],
 ['Copper strings','Rain drum','Call the city'],
 ['Lantern buoy','Pilot boat','Bring the fleet in'],
 ['Floodgates','Harbor keys','Break the loop']
]
const chapters=[
 [],
 ['The sieve catches a name in the ink. It is yours.','A stamp makes the letters readable. Each is an apology for a wreck you have not seen yet.','Send them upriver before the mirror tide turns.'],
 ['You print the letters backward. Your double signs them.','Her address is a grove of lights growing out of salt.','The two seals touch through the glass. A seed slips between them.'],
 ['A branch takes root in the oldest letter.','Strike a reed and a name shakes loose. The missing sailors have been singing all along.','Play their names in order. The trees lean toward the sound.'],
 ['Copper wires run from the orchard into a flooded engine room.','Your drum answers the pumps. Lights turn on behind a thousand windows.','The city rises. On its roof stands the diver, holding a coil of rope.'],
 ['A buoy marks the channel where the first ship sank.','The pilot knows the wreck. She says you were its captain.','Guide the ships through one at a time. The diver hands you the other end of the rope.'],
 ['The gates open on the same morning you first found quartz.','Each key fits one harbor. All six captains are you, returning from different voyages.','There is one letter left. Tie it to the buoy and send it back to the beginning.']
]
function chapterText(n){
 const id=passageFor(n),k=(n-1)%2
 let line=tides[n][1]
 for(let j=0;j<3;j++)if(hasUpgrade(id,11+10*k+j))line=chapters[n][j]
 return line
}
function activePassage(id){
 const n=player.survey.sea
 return n>0&&n<7&&passageFor(n)===id
}
function income(id){
 const p=player[id]
 const stockBonus=1+Math.min(1,player[{wake:'b',choir:'h',haven:'c'}[id]].points.add(1).log10().toNumber()/10)
 const upgrades=p.upgrades.length
 return shopFactor(id,11,.001)*(X().action>=8?1.1:1)*(X().card===2?1.2:1)*(hasUpgrade("e",21)?1+player.e.plates.min(30).toNumber()/100:1)*(1+upgrades*.15)*(1+Math.min(p.wins,12)*.05)*stockBonus*(hasChallenge(id,11)?1.25:1)
}
function resetBoard(id,message=''){
 const p=player[id]
 p.step=0;p.boat=0;p.message=message
 p.word=['ELSA','LEAS','ASLE','SLAE','LAES'][p.wins%5]
}
function solveBoard(id){
 const p=player[id]
 p.wins++;p.ink=p.ink.add(2);activeWork(3)
 resetBoard(id,'Solved · +2 signal and 3% crystal growth')
 chime(19)
}
const pageMove=(title,fn,ok=()=>true)=>({title,canClick:ok,onClick:fn})
const puzzlePads={
 wake:[
  ['Rotate',p=>{p.word=p.word.slice(1)+p.word[0]}],
  ['Swap first two',p=>{p.word=p.word[1]+p.word[0]+p.word.slice(2)}],
  ['Reverse',p=>{p.word=p.word.split('').reverse().join('')}]
 ],
 choir:[['Low'],['Middle'],['High']],
 haven:[['Alone'],['Crab'],['Snail'],['Kelp']]
}
function song(){
 const p=player.choir
 return Array.from({length:5},(_,j)=>(j*j+Math.floor(j/2)+p.wins*(j+1)+1)%3)
}
function boardMove(id,i){
 const p=player[id],second=inChallenge(id,12)
 p.message=''
 if(id==='wake'){
  puzzlePads.wake[i][1](p);p.step++
  if(p.word===(second?'ALES':'SEAL'))solveBoard(id)
  else if(p.step>=10)resetBoard(id,'The ink ran. Try again.')
 }else if(id==='choir'){
  const notes=song()
  if(second)notes.reverse()
  if(i!==notes[p.step]){resetBoard(id,'Dissonance. Begin the phrase again.');return}
  chime(i*5)
  if(++p.step===5)solveBoard(id)
 }else{
  // Bit zero is the boat. The unguarded bank must not contain a predator and its prey.
  const boat=p.boat&1
  if(i&&((p.boat>>i)&1)!==boat){p.message='That cargo is on the far bank.';return}
  const next=p.boat^1^(i?1<<i:0),unguarded=(next&1)?(~next&14):(next&14)
  const risk=second?((unguarded&2)&&(unguarded&12)):((unguarded&4)&&(unguarded&10))
  if(risk){resetBoard(id,'Cargo lost. The tide brought you back.');return}
  p.boat=next;p.step++
  if(next===15)solveBoard(id)
 }
}
function boardCaption(id){
 const p=player[id],hard=inChallenge(id,12)
 let text
 if(id==='wake')text='<h1>'+p.word.split('').join(' ')+'</h1>Print '+(hard?'ALES':'SEAL')+' in ten moves. '+(10-p.step)+' left.'
 if(id==='choir')text='<h2>'+song().map(i=>['Low','Middle','High'][i]).join(' · ')+'</h2>Play '+(hard?'right to left':'left to right')+' · '+p.step+' / 5'
 if(id==='haven'){
  const bank=n=>['Boat','Crab','Snail','Kelp'].filter((_,i)=>((p.boat>>i)&1)===n).join(' · ')||'—'
  text='<h3>Quay · '+bank(0)+'</h3><br><h3>Ship · '+bank(1)+'</h3><br>Ferry everyone to the ship. Sail alone or with one passenger. Never leave '+(hard?'crab with snail or kelp':'snail with crab or kelp')+' unattended.'
 }
 return '<div class="boardnote">'+text+'<p>'+p.message+'</p>Wins · '+p.wins+'</div>'
}
function shipReady(id){
 if(!activePassage(id)||player.survey.sea===6&&!stageAt(20))return false
 const k=(player.survey.sea-1)%2
 return player.survey.count===96&&hasUpgrade(id,13+10*k)&&hasChallenge(id,11+k)
}
function nextOrder(id){
 if(!activePassage(id))return 'Passage recorded. Follow the next branch on the tree.'
 const n=player.survey.sea,k=(n-1)%2
 for(let j=0;j<3;j++)if(!hasUpgrade(id,11+10*k+j)){
  return plans[n][j]+' · '+(hasAchievement('journal',awardsAt(n,j))?'available below':ranks[j]+' at '+milestonesOfSea[j]+' crystals')
 }
 if(!hasChallenge(id,11+k))return 'Complete the trial on the Trials tab.'
 if(player.survey.sea===6&&!stageAt(20))return 'Finish Last light in X · Orrery before sailing.'
 return player.survey.count===96?'The harbor is ready. Sail to finish this voyage.':'Complete all 96 crystals to sail.'
}
for(const [idx,id] of passageIds.entries()){
 const first=idx*2+1,resource=['letters','voices','rescues'][idx]
 const upgrades={},challenges={},clickables={}
 for(let k=0;k<2;k++){
  const n=first+k
  plans[n].forEach((title,j)=>{
   const key=11+k*10+j
   upgrades[key]={title,description:['Recover the first message.','Restore the instrument.','Open the voyage trial.'][j]+' +15% base signal.',
    currencyLayer:id,currencyInternalName:'ink',currencyDisplayName:'signal',cost:new Decimal([5,18,48][j]),
    unlocked:()=>activePassage(id)&&player.survey.sea===n&&hasAchievement('journal',awardsAt(n,j))&&(!j||hasUpgrade(id,key-1)),
    onPurchase(){chime(10+j*3)}
   }
  })
  const title=[['Dead letters','Mirror type'],['Root song','Rain canon'],['Food chain','Hungry crab']][idx][k]
  challenges[11+k]={
   name:title,unlocked:()=>hasUpgrade(id,13+10*k),
   canEnter:()=>player.survey.sea===n&&!hasChallenge(id,11+k),
   challengeDescription:['Print the word '+(k?'ALES without Reverse':'SEAL')+'.','Play the phrase '+(k?'in reverse':'in order')+'.',k?'Crab threatens both passengers.':'Protect the snail and its food.'][idx]+' Start here, open Puzzle, then return to finish.',
   goalDescription:()=>Math.max(0,player[id].wins-player[id].start)+' / '+(k+1)+' solves',
   rewardDescription:k?'Recover the next branch.':'Signal ×1.25 and passage to the next sea.',
   onEnter(){player[id].start=player[id].wins;resetBoard(id)},
   canComplete:()=>player[id].wins-player[id].start>=k+1,
   onExit(){resetBoard(id)}
  }
 }
 puzzlePads[id].forEach(([label],i)=>{
  clickables[[11,12,21,22][i]]=pageMove(label,()=>boardMove(id,i),()=>!(id==='wake'&&i===2&&inChallenge(id,12)))
 })
 clickables[31]=pageMove('Restart',()=>resetBoard(id))
 addLayer(id,{
  name:['Wake','Choir','Haven'][idx],symbol:['W','Y','H'][idx],row:6+idx,color:['#a1e5ff','#d4b4ff','#ffdb8c'][idx],
  branches:[[idx?passageIds[idx-1]:'t','#9acdde',6]],type:'normal',resource,
  baseResource:'crystals',requires:new Decimal(96),baseAmount:()=>new Decimal(activePassage(id)?player.survey.count:0),
  exponent:.5,resetsNothing:true,layerShown:()=>player.survey.sea>=first,
  startData:()=>({unlocked:true,points:new Decimal(0),ink:new Decimal(0),wins:0,start:0,step:0,word:'ELSA',boat:0,message:''}),
  update(dt){if(activePassage(id))player[id].ink=player[id].ink.add(dt/3600*income(id))},
  canReset:()=>shipReady(id),
  prestigeButtonText:()=>shipReady(id)?'Sail · +1 '+resource.slice(0,-1):'Passage sealed',
  onPrestige(){
   player[id].ink=new Decimal(0)
   newSea();chime(24)
   Vue.nextTick(()=>{if(player.survey.sea<7)visit(passageFor(player.survey.sea),'Survey')})
  },
  upgrades,challenges,clickables,
  tabFormat:{
   Survey:{content:[fieldLine(()=>activePassage(id)?surveyPanel():'<h2>'+formatWhole(player[id].points)+' '+resource+' recovered</h2>'),
    fieldLine(()=>nextOrder(id)), 'prestige-button',
    fieldLine(()=>activePassage(id)?format(player[id].ink)+' signal · '+format(income(id))+'/h · '+['brine','glass','charts'][idx]+' reserves boost yield. Sailing spends signal and resets the local collection.':''),
    'upgrades']},
   Puzzle:{content:[fieldLine(()=>boardCaption(id)),'clickables']},
   Trials:{content:[fieldLine(()=>activePassage(id)?'Buy '+plans[player.survey.sea][2]+' after 80 crystals to enter this trial.':'Passage complete.'),'challenges']},
   Story:{content:[fieldLine(()=>[first,first+1].filter(n=>n<=player.survey.sea).map(n=>'<div class="boardnote"><h2>'+tides[n][0]+'</h2>'+tides[n][1]+chapters[n].map((text,j)=>hasUpgrade(id,11+(n-first)*10+j)?'<p>'+text+'</p>':'').join('')+'</div>').join(''))]}
  }
 })
}

// A low-stakes activity available during the first growth cycle.
addLayer('wheel',{
 name:'Lap wheel',row:'records',type:'none',layerShown:true,color:'#a2e6cf',
 startData:()=>({unlocked:true,points:new Decimal(0),angle:0,streak:0,result:'Strike when the needle enters the brass notch.'}),
 update(dt){player.wheel.angle=(player.wheel.angle+dt*.34)%1},
 clickables:{
  11:pageMove('Polish',()=>{
   const w=player.wheel
   if(Math.abs(w.angle-.5)>.105){w.streak=0;w.result='Too rough. Let the wheel turn.';return}
   w.streak++;w.angle=0;addPoints('wheel',new Decimal(1))
   player.q.points=player.q.points.add(10);chime(12)
   w.result='Polished · +10 grit · +'+activeWork(hasUpgrade('q',31)?1.2:1)+' growth'
  }),
  12:pageMove('Puzzles',()=>visit('journal','Puzzles'))
 },
 tabFormat:[fieldLine(()=>'<h2>Lap wheel</h2><div class="lap"><b style="left:'+100*player.wheel.angle+'%"></b></div>'+player.wheel.result+'<br>Streak · '+player.wheel.streak+' · Polished · '+formatWhole(player.wheel.points)),
  'clickables',fieldLine(()=>'Each polish adds grit and 1% growth. Polishing paste raises that to 1.2%.')]
})
