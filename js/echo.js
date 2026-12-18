// The receiver uses the same TMT clock and save as the lab.
routes.push('echo')
const records=[
 [1,'First return','Quartz rings after the power cuts out.','A second strike answers from beneath the bench.'],
 [8,'The missing shift','Eight samples form a dial. Its needle points down.','The night crew left their names in the gaps between pulses.'],
 [24,'Counterweight','The lift returns full of stones. Each weighs exactly one memory.','Balance the furnace. Something below is trying to come up.'],
 [48,'Negative sky','The receiver prints a map of stars below our feet.','Every mineral is a window. Who is looking back?'],
 [80,'Parallax','A gloved hand adjusts the feed from the other side.','It moves a heartbeat before yours.'],
 [96,'Daybreak','Two labs share one sunrise. The crew step into the light.','One empty glove remains. In the next cycle, try listening faster.']
]
const receiver=()=>player.echo
const targetHeat=()=>12+receiver().casts%6
function strike(n){
 const r=receiver()
 if(n===0){
  const hit=Math.abs(r.wave-.5)<.12
  r.streak=hit?r.streak+1:0
  if(hit)r.points=r.points.add(1)
  r.signal=hit?'Clear return +1':'Static'
  r.wave=0
 }else{
  r.heat+=n
  if(r.heat>=targetHeat()){
   if(r.heat===targetHeat()){
    r.casts++
    r.points=r.points.add(2)
    r.signal='Cast sealed +2'
   }else r.signal='Overflow'
   r.heat=0
  }
 }
}
const taps={}
;[0,3,5].forEach((n,i)=>taps[11+i]={title:'Tune',canClick:()=>specimenCount()>=(n?8:1)&&receiver().activeChallenge!=(n?11:12),onClick:()=>strike(n)})
addLayer('echo',driftLayer('Echo',2,'#ffa78d',{
 branches:['ions','medals'],resource:'returns',layerShown:()=>specimenCount()>=1,
 startData:()=>({unlocked:true,points:new Decimal(0),wave:0,heat:0,casts:0,streak:0,signal:'Listening',baseline:0}),
 update(dt){const r=receiver();r.wave=(r.wave+dt/2.4)%1},
 clickables:taps,
 milestones:Object.fromEntries(records.map(([n,title],i)=>[i,{requirementDescription:title,effectDescription:'Recover transmission',done:()=>specimenCount()>=n}])),
 upgrades:{
  11:{title:'Copper coil',description:'+15% growth',cost:new Decimal(3)},
  12:{title:'Twin lens',description:'+25% insight',cost:new Decimal(6),unlocked:()=>specimenCount()>=8},
  13:{title:'Deep array',description:'+4% growth per completed region',cost:new Decimal(10),unlocked:()=>specimenCount()>=48}
 },
 challenges:{
  11:{name:'Blackout',challengeDescription:'Casting disabled. Land three consecutive returns.',onEnter(){receiver().streak=0},canComplete:()=>receiver().streak>=3,rewardDescription:'+12% growth'},
  12:{name:'Vacuum',unlocked:()=>specimenCount()>=24,challengeDescription:'Receiver muted. Seal three casts using only +3 and +5.',onEnter(){receiver().baseline=receiver().casts;receiver().heat=0},canComplete:()=>receiver().casts-receiver().baseline>=3,rewardDescription:'+20% insight'}
 },
 achievements:{
  11:{name:'Perfect fifth',done:()=>receiver().streak>=5},
  12:{name:'Glass ocean',done:()=>receiver().casts>=6&&player.lab.run.marks.length>=8}
 }
}))
let scene=-1,frame=0
function echoPanel(){
 const r=receiver(),a=r.activeChallenge
 const list=records.map(([n,t],i)=>specimenCount()>=n?button('scene-'+i,t):'<small>Transmission at '+n+' specimens</small>').join('')
 const film=scene<0?'':'<div class="film">'+icon(records[scene][0]-1,true)+'<p>'+records[scene][frame+2]+'</p>'+button('next',frame?'Close':'Next')+button('skip','Skip')+'</div>'
 return box('Echo · '+r.points+' returns', '<p>'+r.signal+' · streak '+r.streak+'</p><div class="dial"><i style="left:'+100*r.wave+'%"></i></div>'+button('tap-11','Listen in the gold band · +1','mint',a==12)+
 (specimenCount()<8?'<p>Furnace opens at 8 specimens.</p>':'<p>Reach exactly '+targetHeat()+' heat for two returns. Overflow clears the furnace. Heat '+r.heat+' · casts '+r.casts+'</p>'+[3,5].map((n,i)=>button('tap-'+(12+i),'+'+n,'',a==11)).join('')))+
 box('Instruments',[11,12,13].map(i=>{const u=tmp.echo.upgrades[i];return u.unlocked?button('coil-'+i,u.title+' · '+u.description+' · '+(hasUpgrade('echo',i)?'Installed':u.cost+' returns'),'',hasUpgrade('echo',i)||r.points.lt(u.cost)):''}).join(''))+
 box('Trials',[11,12].map(i=>{const c=tmp.echo.challenges[i];return c.unlocked?'<p>'+c.challengeDescription+' Reward '+c.rewardDescription+'</p>'+button('trial-'+i,c.name+' · '+challengeButtonText('echo',i),'',!!(a&&a!=i)||hasChallenge('echo',i)):'<small>Vacuum opens at 24 specimens</small>'}).join('')+
 [11,12].map(i=>hasAchievement('echo',i)?'<p>✦ '+tmp.echo.achievements[i].name+'</p>':'').join(''))+box('Recovered transmissions',film+list)
}
