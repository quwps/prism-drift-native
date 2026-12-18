# Prism Drift · The Undertide

[Play](https://quwps.github.io/prism-drift-native/) · [Upstream TMT](https://github.com/Acamaeda/The-Modding-Tree/tree/4d8a86c)

The station under the reef is ringing. Collect 96 minerals and raise 12 lifetime stars to answer it.

## First dive

* Open Q for the quarry. Dust also earns equal grit. Buy the wash pan, a diamond bit and the sluice. The archive keeps your discoveries through resets.
* Cut dust into facets at F. Cutting starts a new quarry. Six spare facets buy a rain wheel for passive production. Eight lifetime facets unlock automatic bits until you raise a star.
* Open I to strike the moving note. Strike when the filled square enters the gold frame. At eight finds, pour batches of two or five to reach the target exactly. Each success gives a permanent chord and triples dust for 30 seconds. Turn on Bell to hear the notes.
* Try the two trials before raising a star. Finish the trial to bank its reward. Prestige ends an active attempt.
* Raise stars at O with at least 40 unspent facets. The first star protects quarry upgrades and four automate facet production. Spend stars freely toward the lifetime goal.
* A holds the illustrated cabinet and replayable transmissions. Use the gear for TMT save controls. Offline credit is limited to 72 hours.

## Implementation

Commit 23a9b02 has the same file tree as Acamaeda 4d8a86c. This edition was written from scratch after that checkpoint. The old interface, game scripts and save format are absent. Its separate storage key leaves previous editions intact. The local Celestial Incremental factors and prestige layers informed the staged multipliers and milestone automation. No Celestial runtime files are required.

The original loader reads js/mod.js, js/layers.js and js/tree.js. Native components handle navigation, tabs, upgrades, buyables, challenges, achievements and milestones. The framework provides its own Vue dependency. No build step is required. Serve this directory over HTTP with network access to unpkg.

The Chromium expedition workflow runs tests/browser.cjs against a checkout on push and the public Pages URL on manual dispatch. Tests use isolated browser contexts. The expedition advances TMT time in steps to reach the ending without setting balances. Reload coverage backdates an isolated save to test offline credit.
