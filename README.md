# Prism Drift · Echo

[Play on GitHub Pages](https://quwps.github.io/prism-drift-native/) · [Migration notes](MIGRATION.md) · [Original framework](https://github.com/Acamaeda/The-Modding-Tree)

Grow quartz by adding one oxygen to the starting feed. Claim its medal and open Echo on the tree. Grow 96 specimens across twelve regions to unlock the accelerated remix. Each new region clears tools and insight. Medals and instruments survive regional resets.

## Echo

Press Listen when the needle crosses gold. A hit earns one return and restarts the sweep. Spend three returns on a growth coil or save for the insight lens at eight specimens. The furnace opens then too. Combine heat in steps of three and five without overshooting. Exact casts pay two returns.

Blackout disables casting while you chain three hits. Vacuum opens at 24 specimens and silences the dial while you make three casts. Click the active trial again to claim success or leave early. At 48 specimens the array turns completed regions into growth. Six illustrated transmissions open at 1, 8, 24, 48, 80 and 96 specimens. Replay or skip them from Echo. Two discoveries stay hidden until earned.

## Saves and testing

First launch looks for the original TMT run and then the older v1 save on the same origin. The new key is prism-drift-echo. Settings imports and exports JSON. Portable saves keep completed rewards but reset in-progress Echo trials, heat and streaks. Remix starts over. Use one active tab per edition.

Serve the root over HTTP. The original Vue dependency loads from unpkg. Run node verify.cjs and node overnight.cjs with Node 24.

The automated suite completed the unattended run in 642.36 simulated hours and remix in 21.54. Nine scheduled check-in simulations finished in 407.79–479.30 hours. Checks include medal totals, region milestones, tool purchase, legacy migration, reload, Echo unlock, both trials, secret awards, all three instruments and portable reward restoration. A simulated DOM exercise navigated the tree, opened and skipped a transmission, completed Blackout and purchased the coil. These checks do not establish real browser layout, audio playback, human pacing or exhaustive puzzle coverage.
