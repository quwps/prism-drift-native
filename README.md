# Prism Drift · Seven Soundings

[Play](https://quwps.github.io/prism-drift-native/) · [Upstream TMT](https://github.com/Acamaeda/The-Modding-Tree/tree/4d8a86c)

The station under the reef is ringing. Collect 96 minerals and raise 12 lifetime stars to surface. Then chart the outer sea, clear four crossings and ignite an eight-lens beacon. Its light reveals six more voyages. Version 6 keeps earlier TMT saves. A partially grown version 3 crystal keeps its completion percentage.

## Pacing and the home tree

All 672 crystals grow through production and play. There is no minimum wait. Dust production increases passive growth with diminishing returns. Active rewards apply immediately and surplus growth carries into the next specimen. The next crystal starts automatically. Offline time counts up to 72 hours per absence, and each completed voyage waits for the player to sail.

The four illustrated dock controls open the field journal. Press A, S, C or P for direct access. Browse eight specimens per page and select Current to return to the active seam. Achievements shows the next license, Secret achievements conceals undiscovered conditions, and Challenges and Puzzles link to the original TMT layers. Try the Lap wheel for grit during the first cycle. Crystal progress survives facet and star resets.


## First dive

* Open Q and follow the gold diamond. Each correct strike gives dust, grit and crystal growth. The reward grows for the first five hits. A miss breaks the chain but keeps earned resources.
* Buy the Wash pan for 8 grit. It opens Diamond bits, Chisel and Sluice during Quartz. Choose Chisel for double strike growth or Sluice for three times the dust production. Buy both to unlock the Mill for 50% more passive growth.
* At 60 dust, click **Cut facets** in Q or open F. Cutting clears dust, grit and drill levels. Keep Quarry upgrades and all crystal growth. Spend the first facet on Refraction for four times the dust production. This unlocks Rain wheel for 6 facets. Earn Halite and buy Rain wheel to unlock Facet focus.
* Lap wheel hits give 10 grit and 2% crystal growth. After Quartz and the Mill, buy Polishing paste to raise that to 5%. Instrument successes give 3%, workshop wins give 6%, chart routes give 8% and post-Beacon puzzles give 12%.
* Open I to strike the moving note. Strike when the filled square enters the gold frame. At eight finds, pour batches of two or five to reach the target exactly. Each success gives a permanent chord and triples dust for 30 seconds. Turn on Bell to hear the notes.
* Try the two trials before raising a star. Finish the trial to bank its reward. Prestige ends an active attempt.
* After eight finds, raise stars at O with at least 40 unspent facets. Four stars automate facet production. Spend stars freely toward the lifetime goal.
* A holds the illustrated cabinet and replayable transmissions. Use the gear for TMT save controls. Offline credit is limited to 72 hours.

## Beyond the Bell

| Node | Opens | What to do |
| --- | --- | --- |
| B · Brine | 24 minerals | Keep brine for both downstream workshops. In Valves, flip adjacent pairs to close every blue light. Valve five wraps to one. |
| R · Reef | 60 minerals | Grow pearls or dive for them. A leak loses the unbanked basket. Surface at depth three or more to count a deep return. |
| H · Foundry | 24 minerals and a lifetime star | Fire glass with +3, −2 and doubling. Reach the target in five moves without leaving 0–16. |
| C · Charts | 96 minerals and 12 lifetime stars | Use the Strait for balanced reserves or select a richer side route. Visit three compass buoys in order for a chart bonus. |
| D · Crossings | Same as Charts | Start trials at 0, 1, 2 and 4 lenses. Meet the goals while production is disrupted, then return to finish. Spend each seal on a permanent upgrade. |
| T · Beacon | Same as Charts | Install eight lenses. Each costs three times the last, starting at 600 charts. Complete all four crossings and click Ignite. |

Each workshop pays passively and has a repeatable machine with 20 levels. Reserve bonuses use 1 + log₁₀(1 + stock). Spending down a large reserve can slow the next workshop. The active games pay extra supplies and charts. Passive production alone can finance all lenses, while ignition requires the four active trials.

Lens installation spends all charts. It clears survey crews until you install lens six. Other supplies, upgrades and game progress survive. Toggle automatic workshop purchases in Tower starting at lens three. Visit Projects at lenses two through seven to trade brine, pearls, glass, facets, charts and stars for improvements. Earlier game wins count toward their effects.

## After the Beacon

| Prestige layer | Voyages | Trial |
| --- | --- | --- |
| Wake | Undertow and Salt Mirror | Rearrange letters on the press. The second crossing disables Reverse. |
| Choir | Night Orchard and Copper Rain | Follow a five-note phrase, then learn to play it backward. |
| Haven | Starless Sound and Homewater | Ferry three passengers without leaving an unsafe pair. The second voyage changes which passenger poses a threat. |

Each voyage has three watch achievements at 8, 40 and 80 crystals. Earn signal from reserves and puzzle wins, buy the three story upgrades in order, then start the trial. Return to Trials to finish after meeting its goal. At 96 crystals, sail from Survey. This spends local signal and starts the next collection. Earlier rewards and story pages remain available. The last Haven crossing completes the expedition.

## Implementation

Commit 23a9b02 has the same file tree as Acamaeda 4d8a86c. This edition was written from scratch after that checkpoint. The old interface, game scripts and save format are absent. Its separate storage key leaves previous editions intact. The local Celestial Incremental factors and prestige layers informed the staged multipliers and milestone automation. The expansion draws on the local Factory production milestones, Hive resource chains, Overworld ranks and Interspace project rewards. The field journal and branching voyage progression draw on the local Celestial achievement, Light Rift and multiverse map references. No Celestial runtime files are required.

The original loader reads js/mod.js, js/layers.js, js/horizon.js, js/passage.js and js/tree.js. Native components handle navigation, tabs, upgrades, buyables, challenges, achievements and milestones. The framework provides its own Vue dependency. No build step is required. Serve this directory over HTTP with network access to unpkg.

The Chromium expedition workflow runs tests/browser.cjs against a checkout on push and the public Pages URL on manual dispatch. Tests use isolated browser contexts. The expedition advances TMT time in steps to reach the ending without setting balances. Reload coverage backdates an isolated save to test offline credit.


## Timing checks

The v5 reference route took about 504 simulated hours to finish all seven voyages with mostly passive growth. This is a balance benchmark. Active play can finish crystals much sooner. Purchase order, puzzle wins and time between visits all change the result.

The regression route completes Quartz through strikes without advancing the clock between hits. Browser checks cover the 59-to-60 dust threshold, upgrade chains, resets, all six post-Beacon prestige events, reconstructed v1–v3 saves, offline credit, bell audio, desktop and mobile layouts, and all 672 crystal sprites.

## Tide Engine · E

After 24 finds, spend 60 brine on an impeller. Buy turbines with pressure. Route stored pressure to dust or sea works. Stamp 5,000 pressure for one permanent plate, or bank 125,000 for five at once. Stamping empties the engine and removes both machine types. Your other stocks and engine upgrades survive. Crew has two optional automation switches. Turn off auto impellers to save brine for projects. After ignition, Mail chute turns your plates into extra signal.

## Orrery · X
Buy Wash pan and open X. Follow the lit pulse, buy ring levels, ascend at cap and recast for prisms. Buy two appointments across runs before Horizon. The Crew tab gives each reset a separate pilot. Switch off smaller resets while saving for larger ones. Trial entry clears lower production, so check the preview. The final Homewater sailing requires the twelve outer relics. Start during Quartz to work on both routes together.

See [reset rules](RESET_ARCHITECTURE.md), [route](PROGRESSION_GRAPH.md) and [crew](AUTOMATION_SYSTEM.md).
