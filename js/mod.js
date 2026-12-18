let modInfo = {
 name:"Prism Drift · The Undertide", id:"quwps-undertide-1", author:"quwps",
 pointsName:"dust", initialStartPoints:new Decimal(0), offlineLimit:72,
 modFiles:["layers.js","horizon.js","tree.js"],
 discordName:"",discordLink:""
}
let VERSION={num:2,name:"Beyond the Bell"}
let changelog="Beyond the Bell · Six new layers, four crossings and a lighthouse beyond the drowned station."
let winText="The eight lenses turn together. Across the sea, a hundred lost ships answer the light."
var doNotCallTheseFunctionsEveryTick=[],backgroundStyle={}
var displayThings=[()=>found()+" / 96 minerals · "+(found()<96?"Next: "+stones[found()]:"Collection complete"),()=>firstVoyage()?"Beacon · "+player.t.points+" / 8 lenses · "+crossings()+" / 4 crossings":found()>=24?"Follow the brine branch · B":"Brine opens at 24 minerals"]
function addedPlayerData(){return {}}
function getStartPoints(){return new Decimal(0)}
function canGenPoints(){return true}
function maxTickLength(){return 72*3600}
function fixOldSave(version){if(version<2)player.keepGoing=false}
function firstVoyage(){return found()===96 && player.o.total.gte(12)}
function isEndgame(){return player.t.lit}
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
