let modInfo = {
 name:"Prism Drift · Seven Soundings", id:"quwps-undertide-1", author:"quwps",
 pointsName:"dust", initialStartPoints:new Decimal(0), offlineLimit:72,
 modFiles:["layers.js","horizon.js","passage.js","engine.js","orrery.js","tree.js","works.js"],
 discordName:"",discordLink:""
}
let VERSION={num:8,name:"The folded boat"}
let changelog="The folded boat · Temper dust, rebuild twice and chart each destination. Long tides · Smaller production bonuses throughout. All existing progress is kept. Orrery · Chart the rings after Rain wheel and four crystals. Finish Last light before sailing Homewater. Tide Engine · At 24 finds convert brine into pressure and permanent plates.  Dust production and active play grow crystals. Cut your first facet at 60 dust."
let winText="The last ship enters the harbor. You leave the buoy ringing for the next keeper."
var doNotCallTheseFunctionsEveryTick=[],backgroundStyle={}
var displayThings=[()=>surveyTitle(),()=>surveyClock()]
function addedPlayerData(){return {survey:{sea:0,count:0,work:0}}}
function getStartPoints(){return new Decimal(0)}
function canGenPoints(){return true}
function maxTickLength(){return 72*3600}
function fixOldSave(version){
 if(version<8){
  const m=works()
  const progress=player.q.total.gt(0)||player.f.total.gt(0)||player.q.upgrades.length||found()>0
  if(progress){
   m.keels=2
   const n=found(),stars=player.o.total
   m.opened=ports.filter(([id])=>({
    f:true,a:n>0,g:player.f.total.gte(3)||n>=8,x:player.q.upgrades.some(k=>Number(k)===11)||n>0||X().stage>0,
    o:n>=8,z:n>=16,b:n>=24,e:n>=24,h:n>=24&&stars.gt(0),r:n>=60,c:firstVoyage(),d:firstVoyage(),t:firstVoyage()
   })[id]).map(([id])=>id)
  }
 }
 if(version<6)player.x.dock=4
 if(version>=4)return
 if(version===3){
  const s=player.survey
  if(s.sea<7&&s.count<96){
   const span=60*[30,35,40,45,45,50,55,60][(s.count*5+s.sea*3)%8]
   s.work=crystalGoal(s.sea,s.count)*Math.min(1,(s.seconds||0)/span)
  }
  delete s.seconds
  delete s.elapsed
  return
 }
 player.keepGoing=false
 const taken=player.a.achievements.filter(id=>Number(id)<331).length
 const previous=Math.floor(player.q.total.max(1).div(10).log(1.32).toNumber()+1+1e-10)
 player.survey.count=Math.min(96,Math.max(taken,previous,0))
 if(version<4&&firstVoyage()){works().keels=2;works().opened=ports.map(p=>p[0])}
 if(player.t.lit)player.survey={sea:1,count:0,work:0}
 if(player.tab==='tmp.gameEnded')player.tab='q'
}
function firstVoyage(){return found()===96 && player.o.total.gte(12)}
function isEndgame(){return player.survey.sea===7}
const surgeFactor=1.25
const bitBoost=()=>getBuyableAmount('q',11).mul(.12).add(1)
const facetBoost=()=>player.f.total.add(1).pow(.22)
const starBoost=()=>player.o.total.add(1).pow(.45)
const chordBoost=()=>player.g.points.add(1).pow(.12)
function getPointGen(){
 let gain=starBoost().mul(.5).mul(1+found()*.005)
 if(!inChallenge('g',11)){
  gain=gain.mul(bitBoost())
  if(hasUpgrade('q',11))gain=gain.mul(1.2)
  if(hasUpgrade('q',12))gain=gain.mul(1.2)
 }
 if(!inChallenge('g',12))gain=gain.mul(facetBoost())
 if(hasUpgrade('f',11))gain=gain.mul(1.2)
 if(hasUpgrade('o',11))gain=gain.mul(1.2)
 if(hasChallenge('g',11))gain=gain.mul(1.2)
 if(player.g.surge>0)gain=gain.mul(surgeFactor)
 return gain.mul(temperPower()).mul(hullPower()).mul(dustFactor()).mul(orbitPower()).mul(tideRoute(false)).mul(hasUpgrade("b",11)?1.2:1).mul(player.t.points.mul(.12).add(1)).mul(chordBoost())
}

// TMT 2.7 checks player.autosave at unload, but stores it in options.
// Flush the final partial autosave interval with the native serializer.
window.addEventListener('pagehide',()=>{
 if(player && options.autosave && player.versionType===modInfo.id)save()
})
