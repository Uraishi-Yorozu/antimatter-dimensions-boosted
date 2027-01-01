// "Antimatter Dimensions boosted" mod: the optional boosted game speed
// (timespeed) toggle in the header.
//
// This is the single place that defines the toggle's multiplier, so the
// multiplier can be changed later by editing `multiplier` here alone.
// Everything that depends on it derives from this value:
// - getGameSpeedupFactor() in src/game.js (online game speed)
// - offline progress in src/game.js and src/core/black-hole.js
// - Ra's memory production in src/core/celestials/ra/ra.js
//   (square root of the multiplier on each of chunk gain and memory gain)
// - Effarig's Relic Shard gain in src/core/celestials/effarig.js
//   (multiplier^0.7)
// - Imaginary Machine gain speed in src/core/machines.js
//   (multiplier^0.4)
// - Glyph Alchemy Momentum increase in src/core/celestials/ra/ra.js
//   (multiplier^0.4 on the amount above 1)
// - Glyph Alchemy Uncountability generation in src/game.js
//   (multiplier^0.4)
// - Lai'tela's Dark Matter Dimensions in
//   src/core/celestials/laitela/dark-matter-dimension.js
//   (multiplier^0.3 on real-time accumulation)
// - Pelle's Galaxy Generator and Reality Shard generation
//   (multiplier^0.2, a Pelle debuff on the booster)
// - the header button label in src/components/BoostSpeedButton.vue
// Effects that read the total game speed (e.g. Auto-EC completion) follow
// automatically through getGameSpeedupFactor().
export const BoostedSpeed = {
  // The timespeed multiplier while the toggle is on. Currently x100;
  // change this one value to change the multiplier everywhere.
  multiplier: 100,

  // Whether the boost is currently taking effect. Eternity Challenge 12
  // runs at a fixed game speed, so the boost does not apply there.
  get isActive() {
    return player.boostedSpeed && !EternityChallenge(12).isRunning;
  },

  // The multiplier to apply in getGameSpeedupFactor(), which returns the
  // EC12 fixed speed before reaching the boost, so no EC12 check is
  // needed here.
  get factor() {
    return player.boostedSpeed ? this.multiplier : 1;
  },

  // The multiplier to apply outside getGameSpeedupFactor() (offline
  // progress, Ra memory), where the EC12 exception must be checked
  // explicitly.
  get activeFactor() {
    return this.isActive ? this.multiplier : 1;
  },

  // Pelle debuffs the mod booster: during Pelle, real-time generation
  // that the booster touches (Galaxy Generator, Reality Shards) only
  // gets multiplier^0.2 (x2.51 at x100) instead of the full factor.
  get pelleFactor() {
    return Math.pow(this.activeFactor, 0.2);
  },
};
