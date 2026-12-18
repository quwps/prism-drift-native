# Prism Drift · Beyond the Bell

[Play](https://quwps.github.io/prism-drift-native/) · [Upstream TMT](https://github.com/Acamaeda/The-Modding-Tree/tree/4d8a86c)

The station under the reef is ringing. Collect 96 minerals and raise 12 lifetime stars to surface. Then chart the outer sea, clear four crossings and ignite an eight-lens beacon. Version 2 keeps your Undertide save.

## First dive

* Open Q for the quarry. Dust also earns equal grit. Buy the wash pan, a diamond bit and the sluice. The archive keeps your discoveries through resets.
* Cut dust into facets at F. Cutting starts a new quarry. Six spare facets buy a rain wheel for passive production. Eight lifetime facets unlock automatic bits until you raise a star.
* Open I to strike the moving note. Strike when the filled square enters the gold frame. At eight finds, pour batches of two or five to reach the target exactly. Each success gives a permanent chord and triples dust for 30 seconds. Turn on Bell to hear the notes.
* Try the two trials before raising a star. Finish the trial to bank its reward. Prestige ends an active attempt.
* Raise stars at O with at least 40 unspent facets. The first star protects quarry upgrades and four automate facet production. Spend stars freely toward the lifetime goal.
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

## Implementation

Commit 23a9b02 has the same file tree as Acamaeda 4d8a86c. This edition was written from scratch after that checkpoint. The old interface, game scripts and save format are absent. Its separate storage key leaves previous editions intact. The local Celestial Incremental factors and prestige layers informed the staged multipliers and milestone automation. The expansion draws on the local Factory production milestones, Hive resource chains, Overworld ranks and Interspace project rewards. No Celestial runtime files are required.

The original loader reads js/mod.js, js/layers.js, js/horizon.js and js/tree.js. Native components handle navigation, tabs, upgrades, buyables, challenges, achievements and milestones. The framework provides its own Vue dependency. No build step is required. Serve this directory over HTTP with network access to unpkg.

The Chromium expedition workflow runs tests/browser.cjs against a checkout on push and the public Pages URL on manual dispatch. Tests use isolated browser contexts. The expedition advances TMT time in steps to reach the ending without setting balances. Reload coverage backdates an isolated save to test offline credit.
