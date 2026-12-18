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
        onPress(){fieldEntry(i).onClick()}
    })),
    clickables:Object.fromEntries([0,1,2,3].map(i=>[11+i,{
        title:()=>fieldEntry(i).title,
        canClick:()=>true,
        onClick(){fieldEntry(i).onClick()}
    }])),
    tabFormat: ["clickables",["tree", function() {return (layoutInfo.treeLayout ? layoutInfo.treeLayout : TREE_LAYERS)}]],
    previousTab: "",
    leftTab: true,
})