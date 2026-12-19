var layoutInfo = {
    startTab: "q",
    startNavTab: "tree-tab",
	showTree: true,

    treeLayout: ""

    
}


// A "ghost" layer which offsets other layers in the tree
addNode("blank", {
    layerShown: "ghost",
}, 
)


addLayer("tree-tab", {
    hotkeys:['a','s','c','p'].map((key,i)=>({
        key,description:key.toUpperCase()+' · '+['Achievements','Secrets','Challenges','Puzzles'][i],
        onPress(){dockVisit(i)}
    })),
    clickables:Object.fromEntries([0,1,2,3].map(i=>[11+i,{
        unlocked:()=>dockOpen(i),title:()=>dockTitle(i),
        canClick:()=>true,
        onClick(){dockVisit(i)}
    }])),
    tabFormat: [["tree", function() {return (layoutInfo.treeLayout ? layoutInfo.treeLayout : TREE_LAYERS)}]],
    previousTab: "",
    leftTab: true,
})
function dockOpen(i){return player.x.dock>i}
function dockStats(i){
 const x=player.x
 const stats=[Math.min(672,player.survey.sea*96+(player.survey.sea<7?player.survey.count:0)),
 hiddenFinds.filter(([l,k])=>hasAchievement(l,k)).length+Number(x.secret),
 trialLinks.reduce((n,[l])=>n+Object.values(player[l].challenges).filter(Boolean).length,0)+Number(!!hasChallenge("z",11))+[1,2,4].filter(m=>x.master&m).length,
 [player.z.boards,player.wheel.points.gt(0),player.g.pours,player.b.wins,player.r.dives,player.h.wins,player.c.maps,player.wake.wins,player.choir.wins,player.haven.wins,x.solved].filter(Boolean).length]
 return stats[i]+' / '+[672,10,16,11][i]
}
function dockMark(i){return dockStats(i)+'-'+(i>=2?activities.filter(([l])=>tmp[l]?.layerShown).length+'-'+player.x.stage:'')}
function dockVisit(i){
 if(!dockOpen(i))return
 Vue.set(player.x.seen,i,dockMark(i));fieldEntry(i).onClick()
}
function dockTitle(i){
 const selected=player.tab==='journal'&&player.subtabs.journal.mainTabs===fieldTabs[i]
 return '<span class="dockItem '+(selected?'current':'')+'">'+fieldEntry(i).title+'<small>'+dockStats(i)+(player.x.seen[i]!==dockMark(i)?' ●':'')+'</small></span>'
}
