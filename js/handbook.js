// All help topics are available from the first specimen.
const topics=[
['First crystal',[
'The lab grows crystals even while you’re away. Fill the bar to keep the specimen and start the next one. Eight specimens complete a region. Grow all 96 to finish.',
'Start with quartz, SiO₂. Select O once so Si reads 1 and O reads 2. Use Pulse to speed up growth, then spend 12 insight on a Collector. After quartz, open Medals and choose Claim all.',
'Use the connected nodes to switch layers. Lab grows crystals, Puzzles gives optional bonuses, Medals stores rewards and Atlas lists every region. Settings handles saves, sound and display.'
]],
['Element feeds and growth',[
'Read each small number after an element as its share of the mix. An element without a number needs one part. For Fe₂O₃, set Fe to 2 and O to 3. The same proportions at 4 and 6 also work.',
'Each press adds one part. After 20 the count returns to 1. Reset feeds sets every count to 1 without losing crystal growth. For a perfect mix, follow the target shown on each button.',
'The limiting element runs out first. Extra parts of other elements lower yield. A better mix improves growth, insight and the Reactor. Even an uneven mix keeps growing.',
'The bar marks four phases. Nucleation starts at 0%, Growth at 8%, Annealing at 25% and Polishing at 55%. Each new phase adds 9% of the initial phase rate and changes the lattice and favored catalyst. The time shown assumes the current rate holds.'
]],
['Insight and upgrades',[
'Insight accumulates every second. Prices on the right are paid in insight. A dimmed tool is too expensive or already at level 22. Prices rise with each purchase.',
'Collector adds 19% of base growth per level. Reactor adds up to 11% per level depending on yield. A Lens adds 35% of base insight. Try a Lens early in a region and growth tools when you are close to finishing it.',
'Tools and unspent insight reset after each group of eight crystals. Your medals, available pulses, completed trials and unlocked regional effects carry over.'
]],
['Pulses and catalysts',[
'Use one full pulse to double growth for two minutes. Spending another adds two minutes to the timer. It does not double the multiplier again. Your bank stores four and recovers one every 30 minutes. Puzzle rewards can fill it sooner.',
'Finish Periclase to unlock Seed, Flux and Prism. Match the favored one for 38% more growth. Flux also gives 60% more insight. Change freely. The check mark shows your selection.',
'From Pearl Shelf, Seed softens the penalty for an uneven mix. From Brass Hollow, Prism gets stronger with each Lens. See Atlas for later bonuses.'
]],
['Automatic buying and mixing',[
'After Quartz, Autobuy starts spending insight on tools. Manual lets you choose purchases yourself. Growth always continues. Starting in Salt Sea you can set a buying priority.',
'Balanced favors the cheapest tool. Output favors Collectors, then Reactors. Study favors Lenses. From Glass Garden, Balanced also picks the preferred catalyst when a new phase or specimen starts.',
'From Pearl Shelf, Match ratio balances the current crystal for free. Auto-mix combines Autobuy with automatic balancing for new crystals at a 19% growth cost. If you are staying in the lab, use Match ratio and switch back to Autobuy.'
]],
['Lattice puzzle',[
'Turn every empty circle into a star. A move reverses the chosen site and the adjacent sites above, below, left and right. At an edge, only the sites on the board change. From Aurora Bay some boards use diagonal neighbors instead. Check the direction shown above the board.',
'Select the same square again to undo its effect. Restart lattice returns the board to its starting pattern. It does not reset your crystal.',
'Each solved phase grants half a pulse and adds 5.5% growth for this crystal. A new phase replaces the board even if you have not solved it. From Aurora Bay, solving two phases gives a further 18% boost.'
]],
['Charge puzzle',[
'Choose how many ions of each type to use. Each button cycles from one to six. Count is the sum of all three quantities. Net charge is the sum of each charge multiplied by its quantity.',
'For a target of 13 ions with charges +2, +1 and −3, use 3, 6 and 4. This gives 3 + 6 + 4 = 13 ions and 6 + 6 − 12 = 0 charge.',
'When the count matches and the charge is zero, choose Bind ions. You get insight and a pulse if there is room in your bank. The next trial starts immediately. You can keep solving trials between growth phases.'
]],
['Medals and Atlas',[
'Each finished specimen earns a medal. An exclamation mark on Medals means there are rewards to collect. Choose Claim all. Each claimed medal adds 0.6% growth for this run. Select a medal to see its formula and region.',
'Select any region number on the main atlas to inspect its eight minerals and bonus. Underlined numbers mark the current region. A check mark means complete. Previewing a region does not move your lab.',
'Regions unlock in order. Each new region adds 8% of base growth and 22% of base insight, plus the special rule listed in Atlas.'
]],
['Saving, backups and offline growth',[
'Progress saves every five seconds in this browser profile. Use one tab at a time. Save now writes immediately. When you return, elapsed time advances the lab with the automation you left enabled.',
'Before switching browsers or clearing site data, choose Export save file. In the other browser, open Settings, choose Import save file and select that JSON file. Confirm to replace the active run.',
'Restore backup swaps your run with the one stored before the last import, restore or remix. Only one backup is kept. Export important runs separately. An older first-edition save migrates on the first visit in the same profile.'
]],
['Controls, display and sound',[
'Use Tab and Shift + Tab to move between controls, then Enter or Space to activate them. Use the arrow keys within the lattice. Skip to current layer bypasses the tree. Press Escape to close this guide.',
'Settings can enlarge text, switch to a plain font and increase contrast. These choices stay in this browser. Use your browser zoom for more magnification.',
'Music and effects switch independently. Turn music on, then choose a track. Popups controls short game notices. Save and error messages still appear.'
]],
['Finishing and remixing',[
'Finish Tridymite in Last Horizon for the ending. You can keep the completed save, inspect Atlas and claim remaining medals.',
'Export first if you want a separate copy. Start a 30× remix creates a new run with faster growth and insight, different lattices and shifted catalyst preferences. It resets tools, medals, regions and trials. Your best remix time and sound preferences carry over.'
]]]
function openGuide(index){
 const panel=$('#guide')
 $('#topics').innerHTML=topics.map(([title,lines],j)=>'<details '+(index===j?'open':'')+'><summary>'+title+'</summary>'+lines.map(t=>'<p>'+t+'</p>').join('')+'</details>').join('')
 panel.showModal()
 panel.scrollTop=0
 const item=panel.querySelector('details[open]')
 if(item&&index>0)item.querySelector('summary').scrollIntoView({block:'start'})
}
