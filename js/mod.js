let modInfo = {
 name:"Prism Drift · Seven Soundings", id:"quwps-undertide-1", author:"quwps",
 pointsName:"dust", initialStartPoints:new Decimal(0), offlineLimit:72,
 modFiles:["layers.js","horizon.js","passage.js","tree.js"],
 discordName:"",discordLink:""
}
let VERSION={num:3,name:"Seven Soundings"}
let changelog="Seven Soundings · Timed growth, a field journal and six seas beyond the Beacon."
let winText="The last ship enters the harbor. You leave the buoy ringing for the next keeper."
var doNotCallTheseFunctionsEveryTick=[],backgroundStyle={}
var displayThings=[()=>surveyTitle(),()=>surveyClock()]
function addedPlayerData(){return {survey:{sea:0,count:0,seconds:0,elapsed:0}}}
function getStartPoints(){return new Decimal(0)}
function canGenPoints(){return true}
function maxTickLength(){return 72*3600}
function fixOldSave(version){if(version>=3)return
 player.keepGoing=false
 const taken=player.a.achievements.filter(id=>Number(id)<331).length
 const previous=Math.floor(player.q.total.max(1).div(10).log(1.32).toNumber()+1+1e-10)
 player.survey.count=Math.min(96,Math.max(taken,previous,0))
 if(player.t.lit)player.survey={sea:1,count:0,seconds:0,elapsed:0}
 if(player.tab==='tmp.gameEnded')player.tab='q'
}
function firstVoyage(){return found()===96 && player.o.total.gte(12)}
function isEndgame(){return player.survey.sea===7}
function getPointGen(){
 let gain=player.o.total.add(1).pow(1.6).mul(1+found()/24)
 if(!inChallenge('g',11)){
  gain=gain.mul(getBuyableAmount('q',11).add(1))
  if(hasUpgrade('q',11))gain=gain.mul(3)
  if(hasUpgrade('q',12))gain=gain.mul(4)
 }
 if(!inChallenge('g',12))gain=gain.mul(player.f.total.add(1).sqrt())
 if(hasUpgrade('f',11))gain=gain.mul(4)
 if(hasUpgrade('o',11))gain=gain.mul(8)
 if(hasChallenge('g',11))gain=gain.mul(2)
 if(player.g.surge>0)gain=gain.mul(3)
 return gain.mul(hasUpgrade("b",11)?2:1).mul(player.t.points.add(1)).mul(player.g.points.add(1).pow(.35))
}

// TMT 2.7 checks player.autosave at unload, but stores it in options.
// Flush the final partial autosave interval with the native serializer.
window.addEventListener('pagehide',()=>{
 if(player && options.autosave && player.versionType===modInfo.id)save()
})
