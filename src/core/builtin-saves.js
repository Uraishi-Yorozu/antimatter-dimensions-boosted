import { DC } from "./constants";
import { deepmergeAll } from "@/utility/deepmerge";

// "Antimatter Dimensions boosted" mod: built-in saves which can be loaded from the Saving options tab.
//
// This is a data-driven list - to add another built-in save, add one entry to BuiltinSaves below with a
// build() function returning a player object (start from a clone of Player.defaultStart and apply the
// differences for the desired game state). The "Load built-in saves" button, the selection modal, the
// confirmation modal, and the loading logic are all driven by this list and need no changes.
//
// The selection modal paginates this list by game progression: set `pageBreakBefore: true` on an entry
// to start a new page at that entry, so page sizes are arbitrary. As a hard cap, no page holds more
// than BUILTIN_SAVES_MAX_PER_PAGE entries - a longer run between manual breaks is split automatically.
// The first six saves are all on page 1, and the seventh (First Eternity) starts page 2.

// Both built-in saves were "created" at 2026-12-01 00:00 Asia/Tokyo.
const BUILTIN_SAVE_CREATED_TIME = 1796050800000;

function baseBuiltinSave() {
  const save = deepmergeAll([{}, Player.defaultStart]);
  save.records.gameCreatedTime = BUILTIN_SAVE_CREATED_TIME;
  // The early-game tutorial steps have long been finished by the time either of these states is reached
  save.tutorialState = 5;
  // Big Crunch and Eternity animations are off in every built-in save, set explicitly here (the
  // shared base every builder chains from) rather than relying on the player.js defaults.
  save.options.animations.bigCrunch = false;
  save.options.animations.eternity = false;
  return save;
}

// Sets the bits for the given normal achievement ids in a save's achievementBits, using the same
// id -> (row, column) mapping as AchievementState (row = floor(id / 10), column = id % 10, stored in
// achievementBits[row - 1] as the bit 1 << (column - 1)). Secret achievements are deliberately never
// part of a built-in save - they are optional by design - so secretAchievementBits stays all-zero.
function applyAchievements(save, achievementIds) {
  for (const id of achievementIds) {
    const row = Math.floor(id / 10);
    const column = id % 10;
    save.achievementBits[row - 1] |= 1 << (column - 1);
  }
}

// Achievements a normal playthrough has earned by the time of the first Big Crunch. Only achievements
// which are necessarily (or essentially always) earned on the way to 1.79e308 antimatter are included;
// anything optional, situational, or dependent on an unrecorded transient state is left out.
const FIRST_INFINITY_ACHIEVEMENTS = [
  // Buying a 1st through 8th Antimatter Dimension - the only way to progress at all
  11, 12, 13, 14, 15, 16, 17, 18,
  // 21 is the first Big Crunch itself; 24 is passing 1e80 antimatter on the way to 1.79e308
  21, 24,
  // The standard path buys a 2nd Antimatter Galaxy before crunching (the in-game How to Play recommends
  // 2 Galaxies, and production stalls around 1e220 antimatter with only one), so it buys both Galaxies
  // (26, 27) and, on the way to the 140 8th Dimensions the 2nd Galaxy costs, passes the Dimension Boost
  // costing 110 8th Dimensions (25)
  25, 26, 27,
  // 31: in the final push, the roughly 1000 bought 1st Dimensions implied by their cost scaling up to
  // 1.79e308 antimatter, times the Dimension Boost multiplier, push a Dimension multiplier past 1e31.
  // 46: 7th Dimensions pass 1e12 long before that. 32: Dimensional Sacrifice is the core loop after the
  // 5th Dimension Boost, and in the final stretch the sacrificed 1st Dimensions pass ~1e245, at which
  // point the total Sacrifice boost passes x600
  31, 32, 46
];
// Deliberately excluded above: optional/situational achievements (22 news tickers, 23 exactly 99 8th
// Dimensions, 28 buying a single 1st Dimension late, 35 being offline for 6 hours), restriction-style
// ones (34 no 8th Dimensions, 36 crunching with exactly 1 Galaxy - the standard path uses 2, 38 buying
// a Galaxy without sacrificing), challenge completions other than NC1's automatic one (47, 48, 56-58),
// transient production-ratio states which leave no record in the save (42, 44), tickspeed milestones
// far beyond this point (45, 66), the sub-2-hour speed achievement 37 (see the run time below), and
// everything from Break Infinity onward (51, 62-68, 71-78, 81-88, 91-98, and all Eternity-era rows).

// The state immediately after the first Big Crunch: everything the crunch resets is back at its starting
// values (no dimensions/boosts/galaxies), with 1 Infinity and 1 unspent Infinity Point. Reaching Infinity
// once means having held 1.79e308 antimatter, and the game also marks Normal Challenge 1 as completed on
// the first crunch (see handleChallengeCompletion in big-crunch.js).
function buildFirstInfinity() {
  const save = baseBuiltinSave();
  // Exactly one full day (24 hours), as specified for this save. This is the save's only Infinity run,
  // so the total played time, the best Infinity and the most recent Infinity are all this same run.
  // At 24 hours none of the Infinity speed achievements (37 needs <= 2 hours, 54 <= 10 minutes, 55
  // <= 1 minute) are earned, and the antimatter below is Achievement 21's reward only.
  const firstInfinityTime = 24 * 60 * 60 * 1000;
  save.infinities = DC.D1;
  save.infinityPoints = DC.D1;
  save.challenge.normal.completedBits |= 1 << 1;
  save.records.totalTimePlayed = firstInfinityTime;
  save.records.realTimePlayed = firstInfinityTime;
  save.records.totalAntimatter = Decimal.NUMBER_MAX_VALUE;
  save.records.bestInfinity.time = firstInfinityTime;
  save.records.bestInfinity.realTime = firstInfinityTime;
  save.records.recentInfinities[0] = [firstInfinityTime, firstInfinityTime, DC.D1, DC.D1, ""];
  save.records.thisEternity.maxIP = DC.D1;
  applyAchievements(save, FIRST_INFINITY_ACHIEVEMENTS);
  // This save is right after a Big Crunch, so its antimatter is Currency.antimatter.startingValue for
  // its achievement set: the maximum of 10 and the "start with antimatter" rewards of Achievements 21
  // (100), 37 (5000), 54 (5e5), 55 (5e10) and 78 (5e25). Only 21 is in this save's set, so it starts
  // with 100 antimatter instead of the fresh-save 10.
  save.antimatter = new Decimal(100);
  return save;
}

// The 12 main Infinity Upgrades, as listed in disChargeAll() in infinity-upgrades.js. Their total cost is
// 34 IP (seven upgrades at 1 IP, galaxyBoost at 2, and the rest at 3, 5, 7, and 10 IP).
const TWELVE_INFINITY_UPGRADE_IDS = [
  "timeMult", "18Mult", "36Mult", "resetBoost", "dimMult", "27Mult", "45Mult", "galaxyBoost", "timeMult2",
  "unspentBonus", "resetMult", "passiveGen"
];

// The achievement set for the 12-Infinity-Upgrades save, exactly as specified by the user: every
// existing normal achievement id from 11 to 38, plus 42, 43, 44, 45, 46 and 54 - 30 achievements in
// total. (The user originally wrote 56 and immediately corrected it to 46.) This is a standalone set,
// defined explicitly rather than as the first-Infinity set plus additions; 55 is not in it. 46 (reach
// 1e12 of Antimatter Dimensions 1-7) is coherent with this save's records: reaching 1.79e308
// antimatter across 40 Infinities unavoidably passes 1e12 of the 7th Dimension.
const TWELVE_INFINITY_UPGRADES_ACHIEVEMENTS = [
  11, 12, 13, 14, 15, 16, 17, 18,
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  42, 43, 44, 45, 46, 54
];

// A state which has bought the 12 main Infinity Upgrades above. This assumes 40 Infinities at 1 IP each:
// 34 IP spent on the upgrades, leaving 6 IP unspent. Like the first-Infinity save, this is the state right
// after a Big Crunch (fresh Infinity, upgrades kept).
function buildTwelveInfinityUpgrades() {
  const save = buildFirstInfinity();
  const totalTime = 4 * 60 * 60 * 1000;
  // Exactly 5 minutes, as specified for this save. That is under the thresholds of the speed
  // achievements in its set (37: <= 2 hours, 54: <= 10 minutes) and over 55's <= 1 minute, which is
  // consistently not in the set.
  const bestInfinityTime = 5 * 60 * 1000;
  save.infinityUpgrades = new Set(TWELVE_INFINITY_UPGRADE_IDS);
  save.infinities = new Decimal(40);
  save.infinityPoints = new Decimal(6);
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  save.records.totalAntimatter = Decimal.NUMBER_MAX_VALUE.times(40);
  save.records.bestInfinity.time = bestInfinityTime;
  save.records.bestInfinity.realTime = bestInfinityTime;
  save.records.recentInfinities[0] = [bestInfinityTime, bestInfinityTime, DC.D1, DC.D1, ""];
  save.records.thisEternity.maxIP = new Decimal(40);
  // This save's achievement set is standalone (see TWELVE_INFINITY_UPGRADES_ACHIEVEMENTS above), so
  // clear the bits buildFirstInfinity set before applying it, so the result is exactly that set.
  save.achievementBits = save.achievementBits.map(() => 0);
  applyAchievements(save, TWELVE_INFINITY_UPGRADES_ACHIEVEMENTS);
  // Same starting-antimatter rule as the first-Infinity save (see Currency.antimatter.startingValue):
  // this set contains 21 (100), 37 (5000) and 54 (5e5), but not 55 (5e10) or 78, so the maximum
  // "start with antimatter" reward is 54's 5e5 antimatter.
  save.antimatter = new Decimal(5e5);
  return save;
}

// The 17 set Infinity Upgrades of the two saves below: the 12 main ones, the whole skipReset column
// (20 + 40 + 80 + 300 IP) and ipOffline (1000 IP). The remaining Infinity Upgrade, the repeatable
// ipMult, is tracked separately in player.IPMultPurchases.
const SEVENTEEN_INFINITY_UPGRADE_IDS = [
  ...TWELVE_INFINITY_UPGRADE_IDS,
  "skipReset1", "skipReset2", "skipReset3", "skipResetGalaxy", "ipOffline"
];

// Achievements for the 12-Challenges save, exactly as specified by the user: rows 1-4 complete
// (11-18, 21-28, 31-38, 41-48), plus 54 and 55 - 34 achievements in total.
const TWELVE_CHALLENGES_ACHIEVEMENTS = [
  11, 12, 13, 14, 15, 16, 17, 18,
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48,
  54, 55
];

// Marks all 12 Normal Challenges as completed and sets every stored fastest completion time.
// NormalChallenge.isCompleted reads the bit (1 << id) for ids 1-12, while bestTimes is indexed
// [id - 2] (see NormalChallengeState.updateChallengeTime), so the array's 11 entries belong to
// NC2-NC12 and NC1 simply has no stored time.
function completeAllNormalChallenges(save, bestTime) {
  save.challenge.normal.completedBits = 0;
  for (let id = 1; id <= 12; id++) save.challenge.normal.completedBits |= 1 << id;
  save.challenge.normal.bestTimes = save.challenge.normal.bestTimes.map(() => bestTime);
}

// Mirrors UpgradeableAutobuyerState.upgradeInterval: every purchase doubles the cost and multiplies
// the interval by 0.6, clamped to the 100 ms minimum (hasMaxedInterval is interval <= 100).
function maxUpgradeableAutobuyerInterval(autobuyerData) {
  while (autobuyerData.interval > 100) {
    autobuyerData.cost *= 2;
    autobuyerData.interval = Math.max(autobuyerData.interval * 0.6, 100);
  }
}

// Mirrors AntimatterDimensionAutobuyerState.upgradeBulk: the bulk doubles up to the 512 cap and
// shares the interval upgrades' cost field, whose cost becomes ceil(2.4 * cost) per purchase.
function maxAntimatterDimensionAutobuyerBulk(autobuyerData) {
  while (autobuyerData.bulk < 512) {
    autobuyerData.bulk = Math.min(autobuyerData.bulk * 2, 512);
    autobuyerData.cost = Math.ceil(2.4 * autobuyerData.cost);
  }
}

// A state with all 12 Normal Challenges completed and 17 Infinity Upgrades bought, right after a Big
// Crunch. Assumed history: 1000 Infinities, with 3 purchases of the repeatable 2x IP upgrade on top
// of the set upgrades (34 + 440 + 1000 + 10 + 100 + 1000 = 2584 IP spent in total), leaving the
// specified 3000 IP unspent - reachable because the x8 IP multiplier makes later crunches worth
// more than 1 IP each. Unlocking every autobuyer at this stage needs no extra flags beyond the
// challenge completions themselves (Tickspeed unlocks from NC9, the Antimatter Dimension autobuyers
// from NC1-NC8, Dimension Boost from NC10, Antimatter Galaxy from NC11 and Big Crunch from NC12);
// only the slow versions bought with antimatter have isBought flags, on Tickspeed and the
// Antimatter Dimensions. The Sacrifice autobuyer (Infinity Challenge 2) and everything from
// Eternity onward do not exist yet at this stage.
function buildTwelveChallengesCompletion() {
  const save = baseBuiltinSave();
  // 2 days of play for the 1000 Infinities and 12 challenge completions; the average run of about
  // 2.9 minutes is consistent with the 1-minute best Infinity below.
  const totalTime = 48 * 60 * 60 * 1000;
  const bestInfinityTime = 60 * 1000;
  save.infinityUpgrades = new Set(SEVENTEEN_INFINITY_UPGRADE_IDS);
  save.IPMultPurchases = 3;
  save.infinities = new Decimal(1000);
  save.infinityPoints = new Decimal(3000);
  completeAllNormalChallenges(save, 10 * 60 * 1000);
  // With skipResetGalaxy bought, a Big Crunch leaves 4 Dimension Boosts and 1 Antimatter Galaxy in
  // place (see skipResetsIfPossible in dimboost.js), so a post-crunch state starts with them.
  save.dimensionBoosts = 4;
  save.galaxies = 1;
  save.auto.tickspeed.isBought = true;
  maxUpgradeableAutobuyerInterval(save.auto.tickspeed);
  for (const autobuyer of save.auto.antimatterDims.all) {
    autobuyer.isBought = true;
    maxUpgradeableAutobuyerInterval(autobuyer);
  }
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  // Every one of the 1000 crunches reached at least 1.79e308 antimatter (the pre-Break goal).
  save.records.totalAntimatter = Decimal.NUMBER_MAX_VALUE.times(1000);
  save.records.bestInfinity.time = bestInfinityTime;
  save.records.bestInfinity.realTime = bestInfinityTime;
  // The most recent crunch, at the best time, gained 8 IP (1 IP times the x8 from 3 ipMult buys).
  save.records.recentInfinities[0] = [bestInfinityTime, bestInfinityTime, new Decimal(8), DC.D1, ""];
  save.records.thisEternity.maxIP = new Decimal(3000);
  applyAchievements(save, TWELVE_CHALLENGES_ACHIEVEMENTS);
  // Starting-antimatter rule (see buildFirstInfinity): this set contains 55, whose 5e10 reward is
  // the largest, so a post-crunch state starts with 5e10 antimatter.
  save.antimatter = new Decimal(5e10);
  return save;
}

// The Break Infinity Upgrades costing less than 1e8 IP (see break-infinity-upgrades.js): the six
// set upgrades below. postGalaxy (5e11), autobuyMaxDimboosts (5e9) and autoBuyerUpgrade (1e15) are
// all at or above the threshold and stay unbought.
const CHEAP_BREAK_INFINITY_UPGRADE_IDS = [
  "totalMult", "currentMult", "infinitiedMult", "achievementMult", "challengeMult", "infinitiedGeneration"
];

// Achievements for the Break Infinity save, exactly as specified by the user: the 12-Challenges
// set, the rest of row 5 (51, 52, 53, 56, 57, 58 - 54 and 55 are already in the set), plus 61 -
// 41 achievements in total. They are consistent with this save's autobuyers: 52 and 53 need every
// upgradeable autobuyer's interval maxed and 61 needs every Antimatter Dimension bulk at 512.
const INFINITY_IS_BROKEN_ACHIEVEMENTS = [
  ...TWELVE_CHALLENGES_ACHIEVEMENTS,
  51, 52, 53, 56, 57, 58, 61
];

// Everything in the 12-Challenges save, plus Break Infinity itself: every Break Infinity Upgrade
// cheaper than 1e8 IP is bought and every autobuyer which exists at this stage is bought out as
// far as it goes. Assumed history: 10000 Infinities in 7 days (an average of about 60 seconds per
// run, consistent with the 1-minute best; kept under 8 days so that Achievement 76, which needs
// 8 days of play, is not satisfied - it is not in this save's set), with roughly 8.2e7 IP spent
// on the Break Infinity Upgrades (about 3.1e7 on the set upgrades and 5.1e7 on the repeatables
// below) on top of the previous save's spending, leaving the specified 1e7 IP unspent.
function buildInfinityIsBroken() {
  const save = buildTwelveChallengesCompletion();
  const totalTime = 7 * 24 * 60 * 60 * 1000;
  save.break = true;
  save.infinityUpgrades = new Set([...save.infinityUpgrades, ...CHEAP_BREAK_INFINITY_UPGRADE_IDS]);
  // The repeatable Break Infinity Upgrades, each bought while its next cost is strictly below 1e8:
  // tickspeedCostMult (1e6, x5 per buy) gets 3 buys before the next costs 1.25e8, dimCostMult
  // (1e7, x5000) gets 1 buy before the next costs 5e10, and ipGen (1e7, x10) gets 1 buy because
  // the next would cost exactly 1e8, which is not strictly below 1e8.
  save.infinityRebuyables = [3, 1, 1];
  save.infinities = new Decimal(10000);
  save.infinityPoints = new Decimal(1e7);
  save.challenge.normal.bestTimes = save.challenge.normal.bestTimes.map(() => 1000);
  // Buy out every upgradeable autobuyer (the Autobuyers.upgradeable list): on top of the Tickspeed
  // and Antimatter Dimension intervals the previous save already maxed, max the Dimension Boost,
  // Antimatter Galaxy and Big Crunch intervals and every Antimatter Dimension bulk. The Sacrifice
  // autobuyer has no purchasable form at this stage (it unlocks from Infinity Challenge 2, which
  // has not been played) and the Eternity-era autobuyers do not exist yet, so both are left alone.
  maxUpgradeableAutobuyerInterval(save.auto.dimBoost);
  maxUpgradeableAutobuyerInterval(save.auto.galaxy);
  maxUpgradeableAutobuyerInterval(save.auto.bigCrunch);
  for (const autobuyer of save.auto.antimatterDims.all) maxAntimatterDimensionAutobuyerBulk(autobuyer);
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  // Post-Break crunches can pass the old 1.79e308 goal; this counts each of the 10000 crunches at
  // exactly that old goal, as a floor.
  save.records.totalAntimatter = Decimal.NUMBER_MAX_VALUE.times(10000);
  // The best Infinity stays at 1 minute (still satisfying Achievement 55), now gaining 1e4 IP.
  save.records.recentInfinities[0] = [60 * 1000, 60 * 1000, new Decimal(1e4), DC.D1, ""];
  save.records.thisEternity.maxIP = new Decimal(1e7);
  // Standalone achievement set (see INFINITY_IS_BROKEN_ACHIEVEMENTS), so clear the inherited bits
  // first, as in buildTwelveInfinityUpgrades.
  save.achievementBits = save.achievementBits.map(() => 0);
  applyAchievements(save, INFINITY_IS_BROKEN_ACHIEVEMENTS);
  // The starting antimatter does not change: 78 is not in this set either, so 55's 5e10 reward is
  // still the largest and the inherited value is already correct.
  return save;
}

// All nine set Break Infinity Upgrades, including the three expensive ones the previous save
// left unbought: postGalaxy (5e11 IP), autobuyMaxDimboosts (5e9) and autoBuyerUpgrade (1e15).
const ALL_BREAK_INFINITY_UPGRADE_IDS = [
  "totalMult", "currentMult", "postGalaxy", "infinitiedMult", "achievementMult", "challengeMult",
  "infinitiedGeneration", "autobuyMaxDimboosts", "autoBuyerUpgrade"
];

// Achievements for the Before-IC2 save, exactly as specified by the user: rows 1-6 complete
// (11-18, 21-28, 31-38, 41-48, 51-58, 61-68), plus 71, 72, 73, 74, 76, 77 and 78 - 55 in total.
// 75 (unlock the 4th Infinity Dimension) is deliberately excluded, matching the Infinity
// Dimensions below. The records in the builder are kept consistent with this set: 76 needs 8 days
// of play, 78 an Infinity in at most 250 ms, 74 a Normal Challenge time sum under 5 seconds
// (65 needs under 3 minutes), 73 reaching 9.9999e9999 antimatter, and 62 a run worth at least
// 1e8 IP per minute.
const BEFORE_IC2_ACHIEVEMENTS = [
  11, 12, 13, 14, 15, 16, 17, 18,
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48,
  51, 52, 53, 54, 55, 56, 57, 58,
  61, 62, 63, 64, 65, 66, 67, 68,
  71, 72, 73, 74, 76, 77, 78
];

// Everything in the Break Infinity save, further along: every Break Infinity Upgrade is bought
// out (all nine set upgrades and the three repeatables at their caps of 8, 7 and 10), Infinity
// Challenge 1 is completed - but not IC2, whose Sacrifice autobuyer reward is therefore still
// locked - and the first three Infinity Dimensions are unlocked and bought. Assumed history:
// 100000 Infinities in exactly 10 days (satisfying Achievement 76, which needs 8 days of play
// and is in this save's set),
// with 1e40 IP unspent. The repeatable 2x IP upgrade has 40 purchases: its cost is
// 10^(purchases + 1) IP at this stage (see InfinityIPMultUpgrade.cost), so the next purchase
// would cost 1e41 IP, more than the 1e40 on hand. Replicanti stays locked; unlocking it costs
// 1e140 IP, far above this save's holdings.
function buildBeforeIC2() {
  const save = buildInfinityIsBroken();
  const totalTime = 10 * 24 * 60 * 60 * 1000;
  save.infinityUpgrades = new Set([...SEVENTEEN_INFINITY_UPGRADE_IDS, ...ALL_BREAK_INFINITY_UPGRADE_IDS]);
  save.infinityRebuyables = [8, 7, 10];
  save.IPMultPurchases = 40;
  save.infinities = new Decimal(100000);
  save.infinityPoints = Decimal.pow10(40);
  // Fastest Normal Challenge times of 100 ms each: the 11 stored times sum to 1.1 seconds,
  // satisfying Achievements 74 (under 5 seconds) and 65 (under 3 minutes).
  save.challenge.normal.bestTimes = save.challenge.normal.bestTimes.map(() => 100);
  // Only Infinity Challenge 1 is completed (bit 1 << id, bestTimes indexed [id - 1]); its best
  // time is 1 second and the other seven challenges have no recorded time.
  save.challenge.infinity.completedBits = 1 << 1;
  save.challenge.infinity.bestTimes = save.challenge.infinity.bestTimes.map(
    (time, index) => (index === 0 ? 1000 : Number.MAX_VALUE)
  );
  // Infinity Dimensions 1-3 unlocked and bought as far as 1e40 IP reasonably reaches (base costs
  // 1e8 / 1e9 / 1e10 IP, cost multipliers x1e3 / x1e6 / x1e8 per purchase): 11, 6 and 4 purchases,
  // leaving next costs of 1e41, 1e45 and 1e42 IP. Each purchase gives 10 dimensions, and a Big
  // Crunch resets each amount to its baseAmount, so amount equals baseAmount in this post-crunch
  // state. The 4th Infinity Dimension (unlock requirement 1e10500 antimatter) stays locked,
  // matching Achievement 75's absence.
  const infinityDimensionPurchases = [11, 6, 4];
  for (let tier = 0; tier < infinityDimensionPurchases.length; tier++) {
    const dimension = save.dimensions.infinity[tier];
    const bought = infinityDimensionPurchases[tier];
    dimension.isUnlocked = true;
    dimension.bought = bought;
    dimension.baseAmount = bought * 10;
    dimension.amount = new Decimal(bought * 10);
    dimension.cost = dimension.cost.times(Decimal.pow([1e3, 1e6, 1e8][tier], bought));
  }
  // A Big Crunch resets Infinity Power to 0 (InfinityDimensions.resetAmount), so even though
  // Achievements 63 and 77 were earned in earlier runs, it starts this run at 0 and the unlocked
  // Infinity Dimensions rebuild it.
  save.infinityPower = DC.D0;
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  // The best Infinity is exactly 0.1 seconds, as specified, satisfying Achievement 78 (at most
  // 250 ms). The most recent run is that same run, gaining 1e39 IP, which also puts the best
  // IP-per-minute rate (computed from recentInfinities) far past Achievement 62's 1e8.
  save.records.bestInfinity.time = 100;
  save.records.bestInfinity.realTime = 100;
  save.records.recentInfinities[0] = [100, 100, Decimal.pow10(39), DC.D1, ""];
  // Peak antimatter of 1e10000 satisfies Achievement 73 (9.9999e9999) while staying below the
  // 4th Infinity Dimension's 1e10500 unlock requirement; total antimatter counts a few such
  // peak runs. The current run has only just started, at the starting antimatter below.
  save.records.totalAntimatter = Decimal.pow10(10000).times(2);
  save.records.thisInfinity.maxAM = new Decimal(5e25);
  save.records.thisEternity.maxAM = Decimal.pow10(10000);
  save.records.thisReality.maxAM = Decimal.pow10(10000);
  save.records.thisEternity.maxIP = Decimal.pow10(40);
  save.records.thisReality.maxIP = Decimal.pow10(40);
  // Standalone achievement set (see BEFORE_IC2_ACHIEVEMENTS), so clear the inherited bits first.
  save.achievementBits = save.achievementBits.map(() => 0);
  applyAchievements(save, BEFORE_IC2_ACHIEVEMENTS);
  // Starting-antimatter rule (see buildFirstInfinity): this set contains 78, whose 5e25 reward
  // is the largest, so a post-crunch state starts with 5e25 antimatter.
  save.antimatter = new Decimal(5e25);
  return save;
}

// Achievements for the Before-Replicanti save: rows 1-7 complete (11-18, 21-28, 31-38, 41-48,
// 51-58, 61-68, 71-78), plus 82 and 87 - 58 in total. 82 (complete all 8 Infinity Challenges)
// follows from every Infinity Challenge being completed below, and 87 needs more than 2 million
// Infinities. The records in the builder are kept consistent with the row-8 achievements which
// are not in this set: 81 needs Infinity Challenge 5 beaten in at most 15 seconds, 84 reaching
// 1e35000 antimatter, and 85 a Big Crunch worth 1e150 Infinity Points.
const BEFORE_REPLICANTI_ACHIEVEMENTS = [
  11, 12, 13, 14, 15, 16, 17, 18,
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48,
  51, 52, 53, 54, 55, 56, 57, 58,
  61, 62, 63, 64, 65, 66, 67, 68,
  71, 72, 73, 74, 75, 76, 77, 78,
  82, 87
];

// Everything in the Before-IC2 save, further along: all 8 Infinity Challenges are completed (so
// the Sacrifice autobuyer, Infinity Challenge 2's reward, is unlocked), the first five Infinity
// Dimensions are unlocked, and the save holds exactly the 1e140 IP that unlocking Replicanti
// costs - but Replicanti itself is not unlocked yet. Assumed history: 3000000 Infinities in
// exactly 12 days (the passive Infinity generation from the 0.1-second best Infinity makes the
// count reachable in that time), with 1e140 IP unspent. The repeatable 2x IP upgrade has 140
// purchases: its cost is 10^(purchases + 1) IP at this stage (see InfinityIPMultUpgrade.cost),
// so the next purchase would cost 1e141 IP, more than the 1e140 on hand.
function buildBeforeReplicanti() {
  const save = buildBeforeIC2();
  save.IPMultPurchases = 140;
  save.infinities = new Decimal(3000000);
  save.infinityPoints = Decimal.pow10(140);
  // All 8 Infinity Challenges completed (bit 1 << id, bestTimes indexed [id - 1]). Every best
  // time is 1 second except Infinity Challenge 5's, which is exactly 20 seconds: Achievement 81
  // (beat IC5 in at most 15 seconds) is not in this save's set, so its time must stay above that.
  save.challenge.infinity.completedBits = 0;
  for (let id = 1; id <= 8; id++) save.challenge.infinity.completedBits |= 1 << id;
  save.challenge.infinity.bestTimes = save.challenge.infinity.bestTimes.map(
    (time, index) => (index === 4 ? 20000 : 1000)
  );
  // Infinity Dimensions 1-5 unlocked. The first four are bought as far as 1e140 IP reasonably
  // reaches (base costs 1e8 / 1e9 / 1e10 / 1e20 IP, cost multipliers x1e3 / x1e6 / x1e8 / x1e10
  // per purchase): 45, 22, 17 and 13 purchases, leaving next costs of 1e143, 1e141, 1e146 and
  // 1e150 IP. The 5th is unlocked but not bought: its first purchase costs exactly 1e140 IP,
  // the save's whole holdings, which are being saved for the Replicanti unlock. Each purchase
  // gives 10 dimensions, and a Big Crunch resets each amount to its baseAmount, so amount
  // equals baseAmount in this post-crunch state. The 6th Infinity Dimension (unlock requirement
  // 1e45000 antimatter) stays locked; reaching it would also have earned Achievement 84
  // (1e35000 antimatter), which is not in this save's set.
  const infinityDimensionBaseCosts = [DC.E8, DC.E9, DC.E10, DC.E20, DC.E140];
  const infinityDimensionCostMultipliers = [1e3, 1e6, 1e8, 1e10, 1e15];
  const infinityDimensionPurchases = [45, 22, 17, 13, 0];
  for (let tier = 0; tier < infinityDimensionPurchases.length; tier++) {
    const dimension = save.dimensions.infinity[tier];
    const bought = infinityDimensionPurchases[tier];
    dimension.isUnlocked = true;
    dimension.bought = bought;
    dimension.baseAmount = bought * 10;
    dimension.amount = new Decimal(bought * 10);
    dimension.cost = infinityDimensionBaseCosts[tier]
      .times(Decimal.pow(infinityDimensionCostMultipliers[tier], bought));
  }
  // Replicanti is not unlocked yet, even though the save holds exactly its 1e140 IP unlock cost.
  save.replicanti.unl = false;
  // The most recent run is the 0.1-second best Infinity, gaining 1e139 IP - below the 1e150 IP
  // of Achievement 85, which is not in this save's set, and still far past Achievement 62's
  // 1e8 IP per minute. The best Infinity is inherited unchanged; total play time is exactly
  // 12 days, as specified.
  const totalTime = 12 * 24 * 60 * 60 * 1000;
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  save.records.recentInfinities[0] = [100, 100, Decimal.pow10(139), DC.D1, ""];
  // Peak antimatter of exactly 1e30000 meets the 5th Infinity Dimension's unlock requirement
  // while staying below Achievement 84's 1e35000; total antimatter counts a few such peak runs.
  // The current run has only just started, at the starting antimatter below.
  save.records.totalAntimatter = Decimal.pow10(30000).times(2);
  save.records.thisEternity.maxAM = Decimal.pow10(30000);
  save.records.thisReality.maxAM = Decimal.pow10(30000);
  save.records.thisEternity.maxIP = Decimal.pow10(140);
  save.records.thisReality.maxIP = Decimal.pow10(140);
  // Standalone achievement set (see BEFORE_REPLICANTI_ACHIEVEMENTS), so clear the inherited
  // bits first.
  save.achievementBits = save.achievementBits.map(() => 0);
  applyAchievements(save, BEFORE_REPLICANTI_ACHIEVEMENTS);
  // Starting-antimatter rule (see buildFirstInfinity): this set contains 78, whose 5e25 reward
  // is the largest, so a post-crunch state starts with 5e25 antimatter.
  save.antimatter = new Decimal(5e25);
  return save;
}

// Achievements for the First-Eternity save, exactly as specified by the user: rows 1-9 complete
// (11-18, 21-28, 31-38, 41-48, 51-58, 61-68, 71-78, 81-88, 91-98) - 72 in total. The records
// in the builder are kept consistent with this set: 81 needs Infinity Challenge 5 beaten in at
// most 15 seconds and 97 an Infinity Challenge time sum under 6.66 seconds, 84 reaching
// 1e35000 antimatter, 93 a Big Crunch worth 1e300 Infinity Points, 95 reaching the Replicanti
// cap, and 98 unlocking the 8th Infinity Dimension (1e60000 antimatter).
const FIRST_ETERNITY_ACHIEVEMENTS = [
  11, 12, 13, 14, 15, 16, 17, 18,
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48,
  51, 52, 53, 54, 55, 56, 57, 58,
  61, 62, 63, 64, 65, 66, 67, 68,
  71, 72, 73, 74, 75, 76, 77, 78,
  81, 82, 83, 84, 85, 86, 87, 88,
  91, 92, 93, 94, 95, 96, 97, 98
];

// The state immediately after the first Eternity: 1 Eternity Point and 1 Eternity, after exactly
// 14 days of play. An Eternity reset (see eternity() in eternity.js) wipes almost everything
// below it, and the milestones which would soften that are not reached yet at 1 Eternity
// (keepAutobuyers needs 2, keepInfinityUpgrades 4, keepBreakUpgrades 8, unlockReplicanti 10), so
// this starts from a fresh default save - which already matches the post-reset values - and only
// applies what survives or is recorded. In particular, compared to the Before-Replicanti save:
// Infinity is no longer broken, all Infinity and Break Infinity Upgrades are gone
// (playerInfinityUpgradesOnReset), the repeatable 2x IP upgrade is back to 0 purchases,
// Infinities and Infinity Points are 0, Dimension Boosts and Galaxies are 0 (skipResetGalaxy is
// gone with the other upgrades), Normal and Infinity Challenge completions are cleared
// (initializeChallengeCompletions; only their best times persist), every autobuyer is back to
// its base interval with the Antimatter Dimension bulks at 1 and the bought slow versions
// un-bought (Autobuyers.reset on ETERNITY_RESET_AFTER), all Infinity Dimensions are locked and
// unbought again (InfinityDimensions.fullReset), Replicanti is locked again with its upgrades
// reset (Replicanti.reset), and the best Infinity and recent Infinities are reset
// (initializeResourcesAfterEternity and resetInfinityRuns). Time Theorems are 0 with no studies
// bought, and the 1 Eternity Point is unspent.
function buildFirstEternity() {
  const save = baseBuiltinSave();
  const totalTime = 14 * 24 * 60 * 60 * 1000;
  save.eternityPoints = DC.D1;
  save.eternities = DC.D1;
  // Challenge best times persist through Eternity even though the completions are cleared:
  // Normal Challenges at 100 ms each (as in the previous saves, satisfying Achievements 65 and
  // 74) and Infinity Challenges at 500 ms each, summing to 4 seconds (satisfying 81's IC5 in at
  // most 15 seconds and 97's sum under 6.66 seconds). completedBits stay 0, as the reset leaves
  // them.
  save.challenge.normal.bestTimes = save.challenge.normal.bestTimes.map(() => 100);
  save.challenge.infinity.bestTimes = save.challenge.infinity.bestTimes.map(() => 500);
  // Replicanti.reset leaves a timer field the fresh-save default does not have.
  save.replicanti.timer = 0;
  save.requirementChecks.reality.noEternities = false;
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  // The first Eternity took the whole 14 days, so it is also the best and most recent Eternity,
  // gaining the 1 Eternity Point on hand. (Vanilla only records bestEternity.time on Eternity
  // and leaves realTime at Number.MAX_VALUE; both are set here so the record reads coherently.)
  save.records.bestEternity.time = totalTime;
  save.records.bestEternity.realTime = totalTime;
  save.records.recentEternities[0] = [totalTime, totalTime, DC.D1, DC.D1, "", DC.D0];
  // The best Infinity is reset by Eternity to 999999999999 (initializeResourcesAfterEternity);
  // the best IP-per-minute rate for the Reality persists, from the 1e300-IP crunch of
  // Achievement 93 in a 0.1-second run.
  save.records.bestInfinity.time = 999999999999;
  save.records.bestInfinity.realTime = 999999999999;
  save.records.bestInfinity.bestIPminReality = Decimal.pow10(302);
  // Peak antimatter of exactly 1e60000 meets the 8th Infinity Dimension's unlock requirement
  // (Achievement 98) and covers Achievement 84's 1e35000; total antimatter counts a few such
  // peak runs. Peak Infinity Points of 1e308 is the Eternity goal itself, covering Achievement
  // 93's 1e300 crunch, and peak Replicanti is the cap, from Achievement 95. Gaining the first
  // Eternity Point also sets the peak Eternity Points records to 1.
  save.records.totalAntimatter = Decimal.pow10(60000).times(2);
  save.records.thisReality.time = totalTime;
  save.records.thisReality.realTime = totalTime;
  save.records.thisReality.maxAM = Decimal.pow10(60000);
  save.records.thisReality.maxIP = Decimal.pow10(308);
  save.records.thisReality.maxEP = DC.D1;
  save.records.thisReality.maxReplicanti = Decimal.NUMBER_MAX_VALUE;
  save.records.bestReality.bestEP = DC.D1;
  applyAchievements(save, FIRST_ETERNITY_ACHIEVEMENTS);
  // Starting-antimatter rule (see buildFirstInfinity): no row 8-9 reward raises it, so 78's
  // 5e25 reward is still the largest. The antimatter setter also raises thisInfinity.maxAM and
  // thisEternity.maxAM to the starting value, as happens in eternity() when the reset antimatter
  // is applied after those records are zeroed.
  save.antimatter = new Decimal(5e25);
  save.records.thisInfinity.maxAM = new Decimal(5e25);
  save.records.thisEternity.maxAM = new Decimal(5e25);
  return save;
}

// The state immediately after the 6th Eternity, with the 1st and 2nd Time Dimensions then bought
// once each and nothing else done in the new run yet: 6 Eternities, 4 Eternity Points left over,
// 12 Time Theorems bought (5 with antimatter, 5 with Infinity Points, 2 with Eternity Points),
// and the same achievements as the First-Eternity save (rows 1-9 complete). Total play time is
// exactly 17 days, three days after the First-Eternity save's 14.
//
// The Eternity Milestones reached at 6 Eternities (see eternity-milestones.js) soften the reset
// compared to the first Eternity: autobuyerIPMult (1), keepAutobuyers (2: start with all Normal
// Challenges complete, all normal autobuyers, and Infinity broken), autobuyerReplicantiGalaxy
// (3), keepInfinityUpgrades (4: start with all Infinity Upgrades), bigCrunchModes (5) and
// autoEP (6). So compared to the First-Eternity save, this one keeps Infinity broken, the 17
// regular Infinity Upgrades (playerInfinityUpgradesOnReset), all Normal Challenge completions
// (initializeChallengeCompletions), the bought-out autobuyers (their reset() returns early), and
// starts with 4 Dimension Boosts and 1 Antimatter Galaxy (initializeResourcesAfterEternity).
// Not yet reached are autoIC (7, so Infinity Challenge completions are still cleared and the
// Sacrifice autobuyer is locked again), keepBreakUpgrades (8, so the Break Infinity Upgrades
// and their repeatables are gone) and unlockReplicanti (10, so Replicanti is locked again with
// its upgrades reset). All Infinity Dimensions are likewise locked and unbought again
// (InfinityDimensions.fullReset), the repeatable 2x IP upgrade is back to 0 purchases, and
// Infinities and Infinity Points are 0. Time Dimension purchases persist through Eternity
// (resetTimeDimensions only resets amounts to the bought count), so the two purchases below are
// this run's, at the base costs of 1 and 5 Eternity Points.
function buildSixEternities() {
  const save = buildFirstEternity();
  const totalTime = 17 * 24 * 60 * 60 * 1000;
  save.eternities = new Decimal(6);
  // Eternity Point accounting across the 6 Eternities: 13 EP earned in total (gains of
  // 1, 1, 2, 2, 2 and 5), of which 3 bought the 2 Eternity-Point Time Theorems (costs 1 and 2)
  // and 6 bought the two Time Dimensions below (costs 1 and 5), leaving the specified 4.
  save.eternityPoints = new Decimal(4);
  save.break = true;
  save.infinityUpgrades = new Set(SEVENTEEN_INFINITY_UPGRADE_IDS);
  save.infinityRebuyables = [0, 0, 0];
  save.dimensionBoosts = 4;
  save.galaxies = 1;
  // All Normal Challenges complete again from the keepAutobuyers milestone, with the same
  // persisted 100 ms best times; Infinity Challenge completions are still cleared (autoIC needs
  // 7 Eternities), with their persisted 500 ms best times inherited unchanged.
  completeAllNormalChallenges(save, 100);
  // The normal autobuyers are kept bought out, exactly as in the Before-Replicanti save: the
  // Tickspeed and Antimatter Dimension slow versions bought, every upgradeable interval at the
  // 100 ms minimum, and every Antimatter Dimension bulk at the 512 cap.
  save.auto.tickspeed.isBought = true;
  maxUpgradeableAutobuyerInterval(save.auto.tickspeed);
  for (const autobuyer of save.auto.antimatterDims.all) {
    autobuyer.isBought = true;
    maxUpgradeableAutobuyerInterval(autobuyer);
    maxAntimatterDimensionAutobuyerBulk(autobuyer);
  }
  maxUpgradeableAutobuyerInterval(save.auto.dimBoost);
  maxUpgradeableAutobuyerInterval(save.auto.galaxy);
  maxUpgradeableAutobuyerInterval(save.auto.bigCrunch);
  // Time Dimensions 1 and 2 bought once each (base costs 1 and 5 Eternity Points, cost
  // multipliers x3 and x9, so the next purchases cost 3 and 45). Each purchase gives exactly
  // 1 Time Dimension, so amount equals bought. The rest are unbought at their base costs.
  const timeDimensionPurchases = [1, 1];
  const timeDimensionNextCosts = [new Decimal(3), new Decimal(45)];
  for (let tier = 0; tier < timeDimensionPurchases.length; tier++) {
    const dimension = save.dimensions.time[tier];
    dimension.bought = timeDimensionPurchases[tier];
    dimension.amount = new Decimal(timeDimensionPurchases[tier]);
    dimension.cost = timeDimensionNextCosts[tier];
  }
  // 12 Time Theorems bought as specified: 5 with antimatter (the 5th cost 1e100000 antimatter),
  // 5 with Infinity Points (the 5th cost 1e400 IP) and 2 with Eternity Points (3 EP in total).
  // They are spent on the standard early active path 11, 22, 32, 42 (costs 1, 2, 2 and 6 = 11
  // theorems); no clean legal path spends the 12th, so 1 theorem is left unspent.
  save.timestudy.amBought = 5;
  save.timestudy.ipBought = 5;
  save.timestudy.epBought = 2;
  save.timestudy.maxTheorem = new Decimal(12);
  save.timestudy.theorem = DC.D1;
  save.timestudy.studies = [11, 22, 32, 42];
  save.requirementChecks.reality.noPurchasedTT = false;
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  // The first Eternity took 14 days; Eternities 2-6 fit in the remaining three days, the fastest
  // taking exactly 1 hour. The 6th Eternity itself took 2 hours and gained the 5 Eternity
  // Points from the accounting above. (As in the First-Eternity save, bestEternity.realTime is
  // set even though vanilla leaves it at Number.MAX_VALUE, so the record reads coherently.)
  save.records.bestEternity.time = 60 * 60 * 1000;
  save.records.bestEternity.realTime = 60 * 60 * 1000;
  save.records.recentEternities[0] = [2 * 60 * 60 * 1000, 2 * 60 * 60 * 1000, new Decimal(5), DC.D1, "", DC.D0];
  // Peak records cover the Time Theorem purchases above: 1e100000 antimatter and 1e400 Infinity
  // Points (the latter below Achievement 103's 1e1000, which is not in this save's set), with
  // the best IP-per-minute rate from that 1e400-IP crunch in a 0.1-second run. Peak Eternity
  // Points held is 10 (the 5 gained on the 6th Eternity plus the 5 left over before it, before
  // the Time Dimensions were bought), and the best single-Eternity gain is that same 5.
  save.records.totalAntimatter = Decimal.pow10(100000).times(2);
  save.records.thisReality.time = totalTime;
  save.records.thisReality.realTime = totalTime;
  save.records.thisReality.maxAM = Decimal.pow10(100000);
  save.records.thisReality.maxIP = Decimal.pow10(400);
  save.records.thisReality.maxEP = new Decimal(10);
  save.records.bestReality.bestEP = new Decimal(5);
  save.records.bestInfinity.bestIPminReality = Decimal.pow10(402);
  // The achievement set is unchanged from the First-Eternity save, and the starting antimatter
  // with it: 78's 5e25 reward is still the largest, already applied by the inherited builder.
  // thisEternity.maxAM likewise stays at the starting value, and maxIP at 0, as the reset
  // leaves them.
  return save;
}

// Achievements for the Milestone-Completion save, exactly as specified by the user: rows 1-10
// complete except 107 (eternity with less than 10 Infinities), which is deliberately excluded -
// 79 in total. The records in the builder are kept consistent with this set: 102 needs every
// Eternity Milestone (the last is at 1000 Eternities), 103 reaching 1e1000 Infinity Points, and
// 104 an Eternity in at most 30 seconds.
const MILESTONE_COMPLETION_ACHIEVEMENTS = [
  11, 12, 13, 14, 15, 16, 17, 18,
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48,
  51, 52, 53, 54, 55, 56, 57, 58,
  61, 62, 63, 64, 65, 66, 67, 68,
  71, 72, 73, 74, 75, 76, 77, 78,
  81, 82, 83, 84, 85, 86, 87, 88,
  91, 92, 93, 94, 95, 96, 97, 98,
  101, 102, 103, 104, 105, 106, 108
];

// The state immediately after the 1000th Eternity, when the last Eternity Milestone
// (autoInfinities) is reached: 1000 Eternities, 1e7 Eternity Points on hand, 43 Time Theorems
// bought (10 with antimatter, 10 with Infinity Points, 23 with Eternity Points), and rows 1-10
// of Achievements complete except 107. Total play time is exactly 21 days, four days after the
// Six-Eternities save's 17.
//
// With every milestone reached, the Eternity reset (see eternity() in eternity.js) keeps far
// more than it did at 6 Eternities: Infinity stays broken with all 26 Infinity and Break
// Infinity Upgrades and their repeatables at their caps (keepBreakUpgrades,
// playerInfinityUpgradesOnReset), all Normal Challenge completions and the bought-out
// autobuyers are kept (keepAutobuyers), and Replicanti starts unlocked (unlockReplicanti).
// Some things still reset regardless of milestones: Infinity Challenge completions are cleared
// (initializeChallengeCompletions; autoIC re-completes them as their antimatter requirements
// are reached again during the run, and also keeps the Sacrifice autobuyer unlocked), all
// Infinity Dimensions are locked and unbought again (InfinityDimensions.fullReset), Replicanti
// amount, galaxies and upgrades reset (Replicanti.reset), the repeatable 2x IP upgrade is back
// to 0 purchases, and Infinities and Infinity Points are 0. No Eternity Challenge has been
// completed - their unlock studies sit behind Time Study 171, far beyond this save's 43
// theorems - and Time Dilation is likewise locked (its unlock study alone costs 5000 theorems).
function buildMilestoneCompletion() {
  const save = buildSixEternities();
  const totalTime = 21 * 24 * 60 * 60 * 1000;
  save.eternities = new Decimal(1000);
  // The 1000th Eternity gained 1e6 Eternity Points on top of the 9e6 already held, for the
  // specified 1e7 on hand. The next Eternity-Point Time Theorem would cost 2^23 = 8388608 EP,
  // which is affordable, but the specified purchase counts are kept as they are.
  save.eternityPoints = new Decimal(1e7);
  save.infinityUpgrades = new Set([...SEVENTEEN_INFINITY_UPGRADE_IDS, ...ALL_BREAK_INFINITY_UPGRADE_IDS]);
  save.infinityRebuyables = [8, 7, 10];
  // Replicanti starts unlocked from its milestone, with amount, galaxies and upgrades reset
  // exactly as Replicanti.reset leaves them.
  save.replicanti = {
    unl: true,
    amount: DC.D1,
    timer: 0,
    chance: 0.01,
    chanceCost: DC.E150,
    interval: 1000,
    intervalCost: DC.E140,
    boughtGalaxyCap: 0,
    galaxies: 0,
    galCost: DC.E170
  };
  // Time Dimensions 1-4 bought as far as 1e7 Eternity Points reasonably reaches (base costs
  // 1 / 5 / 100 / 1000 EP, cost multipliers x3 / x9 / x27 / x81 per purchase): 15, 7, 4 and 3
  // purchases, leaving next costs above the 1e7 on hand. Purchases persist through Eternity
  // and each gives exactly 1 Time Dimension, so amount equals bought after the reset. The
  // 5th-8th Time Dimensions need Time Dilation studies and stay unbought at their base costs.
  const timeDimensionPurchases = [15, 7, 4, 3];
  const timeDimensionNextCosts = [new Decimal(14348907), new Decimal(23914845),
    new Decimal(53144100), new Decimal(531441000)];
  for (let tier = 0; tier < timeDimensionPurchases.length; tier++) {
    const dimension = save.dimensions.time[tier];
    const bought = timeDimensionPurchases[tier];
    dimension.bought = bought;
    dimension.amount = new Decimal(bought);
    dimension.cost = timeDimensionNextCosts[tier];
  }
  // 43 Time Theorems bought as specified: 10 with antimatter (the 10th cost 1e200000
  // antimatter), 10 with Infinity Points (the 10th cost 1e900 IP) and 23 with Eternity Points.
  // They are spent exactly on the active path with both early branches bought out: 11, 21, 22,
  // 31, 32, 41, 42, 51, 61, 71, 81, 91, 101 (costs 1, 3, 2, 3, 2, 4, 6, 3, 3, 4, 4, 4, 4 = 43),
  // leaving no theorem unspent. The next study on the path, 111, costs 12 more.
  save.timestudy.amBought = 10;
  save.timestudy.ipBought = 10;
  save.timestudy.epBought = 23;
  save.timestudy.maxTheorem = new Decimal(43);
  save.timestudy.theorem = DC.D0;
  save.timestudy.studies = [11, 21, 22, 31, 32, 41, 42, 51, 61, 71, 81, 91, 101];
  // The first three Eternity Upgrades (costs 5, 10 and 5e4 EP) are bought; the rest cost
  // 1e16 EP and up, far above the 1e7 on hand. The repeatable 5x EP multiplier (base cost
  // 500 EP, x50 per purchase) has 3 purchases, leaving its next cost at 6.25e7 EP.
  save.eternityUpgrades = new Set([1, 2, 3]);
  save.epmultUpgrades = 3;
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  // The fastest Eternity took exactly 30 seconds, satisfying Achievement 104 (at most 30
  // seconds) without satisfying 113 (at most 250 ms, not in this save's set). The 1000th
  // Eternity itself took 1 minute and gained the 1e6 Eternity Points from the accounting
  // above. (As in the earlier Eternity saves, bestEternity.realTime is set even though vanilla
  // leaves it at Number.MAX_VALUE, so the record reads coherently.)
  save.records.bestEternity.time = 30 * 1000;
  save.records.bestEternity.realTime = 30 * 1000;
  save.records.recentEternities[0] = [60 * 1000, 60 * 1000, new Decimal(1e6), DC.D1, "", DC.D0];
  // Peak records cover the Time Theorem purchases and Achievement 103: 1e200000 antimatter
  // and 1e1000 Infinity Points, with the best IP-per-minute rate from that 1e1000-IP crunch in
  // a 0.1-second run. Peak Eternity Points held is the 1e7 on hand, and the best
  // single-Eternity gain is the 1000th Eternity's 1e6. Total antimatter counts a few peak
  // runs. thisEternity.maxAM stays at the starting value and maxIP at 0, as the reset leaves
  // them.
  save.records.totalAntimatter = Decimal.pow10(200000).times(2);
  save.records.thisReality.time = totalTime;
  save.records.thisReality.realTime = totalTime;
  save.records.thisReality.maxAM = Decimal.pow10(200000);
  save.records.thisReality.maxIP = Decimal.pow10(1000);
  save.records.thisReality.maxEP = new Decimal(1e7);
  save.records.bestReality.bestEP = new Decimal(1e6);
  save.records.bestInfinity.bestIPminReality = Decimal.pow10(1002);
  // Standalone achievement set (see MILESTONE_COMPLETION_ACHIEVEMENTS), so clear the inherited
  // bits first.
  save.achievementBits = save.achievementBits.map(() => 0);
  applyAchievements(save, MILESTONE_COMPLETION_ACHIEVEMENTS);
  // Starting-antimatter rule (see buildFirstInfinity): no row 10 reward raises it, so 78's
  // 5e25 reward is still the largest, already applied by the inherited builder.
  return save;
}

// Achievements for the Pre-EC1 save: the Milestone-Completion set (rows 1-10 complete except
// 107), plus 112 and 113 - 81 in total. 112 needs an Infinity Challenge time sum below 750 ms
// and 113 an Eternity in at most 250 ms; both are matched by the records below. 111, 114-118
// and every row-12 achievement stay unearned: 114 and 115 need Eternity Challenge attempts,
// which have not happened yet, and the records below stay below the rest.
const PRE_EC1_ACHIEVEMENTS = [
  ...MILESTONE_COMPLETION_ACHIEVEMENTS,
  112, 113
];

// The state immediately after the 100000th Eternity, with the Eternity Challenge 1 unlock study
// bought and its secondary requirement (20000 Eternities) long met, but EC1 itself not yet
// started: 100000 Eternities, 1e13 Eternity Points on hand, and 127 Time Theorems bought.
// Total play time is exactly 25 days, four days after the Milestone-Completion save's 21.
//
// The milestone-complete reset state is inherited from the Milestone-Completion save (kept
// autobuyers, Normal Challenge completions, Break Infinity with all 26 upgrades, Replicanti
// unlocked with reset upgrades, cleared Infinity Challenge completions, re-locked Infinity
// Dimensions), with the stage-appropriate differences below. No Eternity Challenge has been
// completed or even attempted, and Time Dilation is still locked (its unlock study alone
// costs 5000 theorems).
function buildPreEC1() {
  const save = buildMilestoneCompletion();
  const totalTime = 25 * 24 * 60 * 60 * 1000;
  save.eternities = new Decimal(100000);
  // The 100000th Eternity gained 1e12 Eternity Points on top of the 9e12 already held, for the
  // specified 1e13 on hand.
  save.eternityPoints = Decimal.pow10(13);
  // Infinity Challenge best times of 50 ms each sum to 400 ms, satisfying Achievement 112
  // (below 750 ms); the completions themselves are cleared by the Eternity reset, as in the
  // previous save. Normal Challenge best times stay at the inherited 100 ms.
  save.challenge.infinity.bestTimes = save.challenge.infinity.bestTimes.map(() => 50);
  // Time Dimensions 1-4 bought as far as 1e13 Eternity Points reasonably reaches (base costs
  // 1 / 5 / 100 / 1000 EP, cost multipliers x3 / x9 / x27 / x81 per purchase): 28, 13, 8 and 6
  // purchases, leaving next costs above the 1e13 on hand. Purchases persist through Eternity
  // and each gives exactly 1 Time Dimension, so amount equals bought after the reset. The
  // 5th-8th Time Dimensions need Time Dilation studies and stay unbought at their base costs.
  const timeDimensionPurchases = [28, 13, 8, 6];
  const timeDimensionNextCosts = [new Decimal(22876792454961), new Decimal(12709329141645),
    new Decimal(28242953648100), new Decimal(282429536481000)];
  for (let tier = 0; tier < timeDimensionPurchases.length; tier++) {
    const dimension = save.dimensions.time[tier];
    const bought = timeDimensionPurchases[tier];
    dimension.bought = bought;
    dimension.amount = new Decimal(bought);
    dimension.cost = timeDimensionNextCosts[tier];
  }
  // 127 Time Theorems bought: 45 with antimatter (the 45th cost 1e900000 antimatter, the next
  // would cost 1e920000), 38 with Infinity Points (the 38th cost 1e3700 IP, the next 1e3800)
  // and 44 with Eternity Points (the next would cost 2^44, about 1.76e13 EP, just above the
  // 1e13 on hand). 119 of them are spent on the Time Dimension route (73, 83, 93, 103) and the
  // Idle route (123, 133, 143), continuing through 151, both of 161 and 162, and 171, plus the
  // remaining early trunk studies 21, 31, 33 and 41: 11, 21, 22, 31, 32, 33, 41, 42, 51, 61,
  // 73, 83, 93, 103, 111, 123, 133, 143, 151, 161, 162, 171 (costs 1, 3, 2, 3, 2, 2, 4, 6, 3,
  // 3, 5, 5, 7, 6, 12, 9, 5, 4, 8, 7, 7, 15 = 119), leaving 8 theorems unspent. The Eternity
  // Challenge 1 unlock study (30) is deliberately not bought yet.
  save.timestudy.amBought = 45;
  save.timestudy.ipBought = 38;
  save.timestudy.epBought = 44;
  save.timestudy.maxTheorem = new Decimal(127);
  save.timestudy.theorem = new Decimal(8);
  save.timestudy.studies = [11, 21, 22, 31, 32, 33, 41, 42, 51, 61, 73, 83, 93, 103, 111, 123,
    133, 143, 151, 161, 162, 171];
  // No Eternity Challenge unlock study has been bought, so the EC state stays at its defaults:
  // nothing unlocked, no secondary requirements recorded, no completions, none running.
  save.challenge.eternity.current = 0;
  save.challenge.eternity.unlocked = 0;
  save.challenge.eternity.requirementBits = 0;
  save.reality.unlockedEC &= ~(1 << 1);
  // The first three Eternity Upgrades stay bought (the rest cost 1e16 EP and up, above the
  // 1e13 on hand, as in the previous save). The repeatable 5x EP multiplier (base cost 500 EP,
  // x50 per purchase) now has 7 purchases, leaving its next cost at 3.90625e14 EP.
  save.epmultUpgrades = 7;
  save.records.totalTimePlayed = totalTime;
  save.records.realTimePlayed = totalTime;
  // The fastest Eternity took exactly 250 ms, satisfying Achievement 113 (at most 250 ms).
  // The 100000th Eternity itself took 1 second and gained the 1e12 Eternity Points from the
  // accounting above. (As in the earlier Eternity saves, bestEternity.realTime is set even
  // though vanilla leaves it at Number.MAX_VALUE, so the record reads coherently.)
  save.records.bestEternity.time = 250;
  save.records.bestEternity.realTime = 250;
  save.records.recentEternities[0] = [1000, 1000, Decimal.pow10(12), DC.D1, "", DC.D0];
  // Peak records cover the Time Theorem purchases: 1e900000 antimatter and 1e3700 Infinity
  // Points, with the best IP-per-minute rate from that 1e3700-IP crunch in a 0.1-second run.
  // Peak Eternity Points held is the 1e13 on hand, and the best single-Eternity gain is the
  // 100000th Eternity's 1e12. Total antimatter counts a few peak runs. thisEternity.maxAM
  // stays at the starting value and maxIP at 0, as the reset leaves them.
  save.records.totalAntimatter = Decimal.pow10(900000).times(2);
  save.records.thisReality.time = totalTime;
  save.records.thisReality.realTime = totalTime;
  save.records.thisReality.maxAM = Decimal.pow10(900000);
  save.records.thisReality.maxIP = Decimal.pow10(3700);
  save.records.thisReality.maxEP = Decimal.pow10(13);
  save.records.bestReality.bestEP = Decimal.pow10(12);
  save.records.bestInfinity.bestIPminReality = Decimal.pow10(3702);
  // Standalone achievement set (see PRE_EC1_ACHIEVEMENTS), so clear the inherited bits first.
  save.achievementBits = save.achievementBits.map(() => 0);
  applyAchievements(save, PRE_EC1_ACHIEVEMENTS);
  // Starting-antimatter rule (see buildFirstInfinity): neither 112 nor 113 raises it, so 78's
  // 5e25 reward is still the largest, already applied by the inherited builder.
  return save;
}

export const BuiltinSaves = [
  {
    id: "first-infinity",
    name: "First Infinity",
    description: "The state right after your first Big Crunch: 1 Infinity, 1 unspent Infinity Point, " +
      "and the 16 Achievements a normal first run earns.",
    build: buildFirstInfinity
  },
  {
    id: "twelve-infinity-upgrades",
    name: "12 Infinity Upgrades",
    description: "All 12 main Infinity Upgrades bought (34 IP spent), with 6 Infinity Points and " +
      "30 Achievements earned.",
    build: buildTwelveInfinityUpgrades
  },
  {
    id: "twelve-challenges-completion",
    name: "12 Challenges Completion",
    description: "All 12 Normal Challenges completed and 17 Infinity Upgrades bought, with " +
      "1000 Infinities, 3000 Infinity Points and 34 Achievements earned.",
    build: buildTwelveChallengesCompletion
  },
  {
    id: "infinity-is-broken",
    name: "Infinity is Broken",
    description: "Infinity is broken and every Break Infinity Upgrade cheaper than 1e8 IP is " +
      "bought, with 10000 Infinities, 1e7 Infinity Points and 41 Achievements earned.",
    build: buildInfinityIsBroken
  },
  {
    id: "before-ic2",
    name: "Before IC2",
    description: "Every Break Infinity Upgrade bought out and Infinity Challenge 1 completed, " +
      "with 100000 Infinities, 1e40 Infinity Points and 55 Achievements earned.",
    build: buildBeforeIC2
  },
  {
    id: "before-replicanti",
    name: "Before Replicanti",
    description: "All 8 Infinity Challenges completed and exactly enough Infinity Points to " +
      "unlock Replicanti, with 3000000 Infinities, 1e140 Infinity Points and 58 Achievements earned.",
    build: buildBeforeReplicanti
  },
  {
    id: "first-eternity",
    name: "First Eternity",
    description: "The state right after your first Eternity: 1 Eternity Point, 1 Eternity, and " +
      "the first nine rows of Achievements complete.",
    pageBreakBefore: true,
    build: buildFirstEternity
  },
  {
    id: "six-eternities",
    name: "Six Eternities",
    description: "The state right after your 6th Eternity, with the 1st and 2nd Time Dimensions " +
      "bought once each, 4 Eternity Points and 12 Time Theorems, and the first nine rows of " +
      "Achievements complete.",
    build: buildSixEternities
  },
  {
    id: "milestone-completion",
    name: "Milestone Completion",
    description: "The state right after your 1000th Eternity, with every Eternity Milestone " +
      "reached, 1e7 Eternity Points, 43 Time Theorems, and the first ten rows of Achievements " +
      "complete except 107.",
    build: buildMilestoneCompletion
  },
  {
    id: "pre-ec1",
    name: "Pre-EC1",
    description: "The state right after your 100000th Eternity, on the Time Dimension and " +
      "Idle Time Study routes with the Eternity Challenge 1 unlock study not yet bought, " +
      "1e13 Eternity Points, 127 Time Theorems, and 81 Achievements earned.",
    build: buildPreEC1
  }
];

// Hard cap on entries per page in the selection modal; manual page breaks (pageBreakBefore) can make
// pages smaller than this, never larger.
export const BUILTIN_SAVES_MAX_PER_PAGE = 10;

// Groups a flat list of built-in saves into pages: a new page starts at each entry with
// pageBreakBefore set, and any run longer than the cap is split into chunks of at most the cap.
export function groupBuiltinSavesIntoPages(saves) {
  const pages = [];
  let page = [];
  for (const save of saves) {
    if ((save.pageBreakBefore && page.length > 0) || page.length >= BUILTIN_SAVES_MAX_PER_PAGE) {
      pages.push(page);
      page = [];
    }
    page.push(save);
  }
  if (page.length > 0) pages.push(page);
  return pages;
}

export const BuiltinSavePages = groupBuiltinSavesIntoPages(BuiltinSaves);

export function findBuiltinSave(id) {
  return BuiltinSaves.find(save => save.id === id);
}

// Loads a built-in save into the current save slot, going through the normal import path so that the save
// is validated, migrated, and stored like any imported save. lastUpdate is set to now so that no offline
// progress is simulated for the time since the built-in save's creation date.
export function loadBuiltinSave(id) {
  const builtin = findBuiltinSave(id);
  if (!builtin) return;
  const save = builtin.build();
  save.lastUpdate = Date.now();
  GameStorage.import(GameSaveSerializer.serialize(save));
}
