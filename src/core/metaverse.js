// "Antimatter Dimensions boosted" mod: the Metaverse layer.
//
// Persistent state, the reset itself, Grid gain, Galaxy Group effects,
// the Antimatter/Eternity Grid tree branches, and display helpers
// for the Metaverse tab. The Metaverse Time Study variant is still
// undecided.
export const Metaverse = {
  // The 4 permanent-tree branches, divided by progression stage (reduced
  // from the earlier 8-branch split on 2026-12-13).
  branches: [
    { key: "antimatterInfinity", name: "Antimatter & Infinity" },
    { key: "eternityDilation", name: "Eternity & Dilation" },
    { key: "realityCelestial", name: "Reality & Celestial" },
    { key: "pelleMetaverse", name: "Pelle & Metaverse" },
  ],

  // Galaxy Group effects (decided 2026-12-14): Groups count as effective
  // Galaxies for tickspeed, and each Group also makes Antimatter Galaxies
  // 1% stronger (Replicanti Galaxies are unaffected). Galaxy Clusters were
  // removed on 2026-12-15 (too overpowered); 瑞規 plans to re-release them
  // later under a different means/criteria.
  groupEffectiveGalaxies: 1,
  distantGroupBonusEffectiveGalaxies: 9,
  antimatterGalaxyStrengthPerGroup: 0.01,


  // Grid tree nodes (designed by 瑞規 in the Grid枝エディタ, implemented
  // 2026-12-14). Each implemented branch is a root node forking into three
  // lanes of three nodes; a lane node requires the previous node in its
  // lane, and lane heads require the root. Purchases are permanent and
  // cannot be respecced. "perks" lists Perk ids that the node permanently
  // keeps/grants (see PerkState.isBought in perks.js).
  treeNodes: [
    // Antimatter & Infinity branch (64 Grid total)
    {
      id: "antimatterInfinity-root", branch: "antimatterInfinity", lane: 0, position: 0, cost: 4,
      name: "Infinity Formula",
      description: "The IP gain formula divisor is 275 instead of 308. " +
        "Each upgrade bought in this branch multiplies IP gain by 4.",
      perks: [],
    },
    {
      id: "antimatterInfinity-antimatter1", branch: "antimatterInfinity", lane: 1, position: 1, cost: 3,
      name: "Antimatter I",
      description: "Dimboost is 10x stronger per Metaverse count. Keeps the SAM Perk.",
      perks: [10],
    },
    {
      id: "antimatterInfinity-antimatter2", branch: "antimatterInfinity", lane: 1, position: 2, cost: 7,
      name: "Antimatter II",
      description: "Antimatter Galaxy requirement base is reduced by 4. Keeps the ANR Perk.",
      perks: [30],
    },
    {
      id: "antimatterInfinity-antimatter3", branch: "antimatterInfinity", lane: 1, position: 3, cost: 10,
      name: "Antimatter III",
      description: "The Dimension Boost multiplier boosts Infinity Dimensions by ^0.05.",
      perks: [],
    },
    {
      id: "antimatterInfinity-achievement1", branch: "antimatterInfinity", lane: 2, position: 1, cost: 3,
      name: "Achievement I",
      description: "Regain one Achievement per 1 day of real time. Keeps the ACH1 Perk.",
      perks: [201],
    },
    {
      id: "antimatterInfinity-achievement2", branch: "antimatterInfinity", lane: 2, position: 2, cost: 7,
      name: "Achievement II",
      description: "Regain one Achievement per 6 hours of real time. Keeps the ACH2 and ACH3 Perks.",
      perks: [202, 203],
    },
    {
      id: "antimatterInfinity-achievement3", branch: "antimatterInfinity", lane: 2, position: 3, cost: 10,
      name: "Achievement III",
      description: "Regain one Achievement per 1 hour of real time. Keeps the ACH1, ACH4 and ACHNR Perks.",
      perks: [201, 204, 205],
    },
    {
      id: "antimatterInfinity-infinity1", branch: "antimatterInfinity", lane: 3, position: 1, cost: 3,
      name: "Infinity I",
      description: "Replicanti Chance cap is 1000%. Keeps the IDAS Perk.",
      perks: [101],
    },
    {
      id: "antimatterInfinity-infinity2", branch: "antimatterInfinity", lane: 3, position: 2, cost: 7,
      name: "Infinity II",
      description: "Replicanti speed is 10x. Keeps the REPAS Perk.",
      perks: [102],
    },
    {
      id: "antimatterInfinity-infinity3", branch: "antimatterInfinity", lane: 3, position: 3, cost: 10,
      name: "Infinity III",
      description: "Keep Dimension Boosts and Infinity Power on Infinity.",
      perks: [],
    },
    // Eternity & Dilation branch (194 Grid total)
    {
      id: "eternityDilation-root", branch: "eternityDilation", lane: 0, position: 0, cost: 8,
      name: "Eternity Formula",
      description: "The EP gain formula divisor is 295 instead of 308. " +
        "Each upgrade bought in this branch multiplies EP gain by 3.",
      perks: [],
    },
    {
      id: "eternityDilation-eternity1", branch: "eternityDilation", lane: 1, position: 1, cost: 12,
      name: "Eternity I",
      description: "The 5x EP upgrade is now 10x EP, and Time Shards are kept on Eternity " +
        "when not in an Eternity Challenge. Keeps the SIP1 and SEP1 Perks.",
      perks: [12, 14],
    },
    {
      id: "eternityDilation-eternity2", branch: "eternityDilation", lane: 1, position: 2, cost: 20,
      name: "Eternity II",
      description: "Antimatter Galaxies are 10% stronger. Keeps the SIP2 and SEP2 Perks.",
      perks: [13, 15],
    },
    {
      id: "eternityDilation-eternity3", branch: "eternityDilation", lane: 1, position: 3, cost: 30,
      name: "Eternity III",
      description: "The free Tickspeed upgrade requirement multiplier is 1.225 instead of " +
        "1.33 (1.25 with Time Study 171). Keeps the IDR and SEP3 Perks.",
      perks: [51, 16],
    },
    {
      id: "eternityDilation-ec1", branch: "eternityDilation", lane: 2, position: 1, cost: 12,
      name: "Eternity Challenge I",
      description: "EC autocompletion speed is multiplied by game speed ^0.4 instead of ^0.1. " +
        "Keeps the TTS, ACT, PASS, IDL and PEC1 Perks.",
      perks: [104, 70, 31, 71, 60],
    },
    {
      id: "eternityDilation-ec2", branch: "eternityDilation", lane: 2, position: 2, cost: 20,
      name: "Eternity Challenge II",
      description: "Max EC completions is now 7, but completions beyond 5 count at " +
        "10% for the EC6 reward and 40% for the EC8, EC11 and EC12 rewards. " +
        "Keeps the TTF, EC2R, EC1R, EC3R and PEC2 Perks.",
      perks: [105, 55, 54, 56, 61],
    },
    {
      id: "eternityDilation-ec3", branch: "eternityDilation", lane: 2, position: 3, cost: 30,
      name: "Eternity Challenge III",
      description: "Max EC completions is now 10, and the EC2, EC4 and EC9 reward caps are " +
        "raised to the 10th power. Keeps the TTM, EC5R, PEC3, ECR and ECB Perks.",
      perks: [106, 57, 62, 72, 73],
    },
    {
      id: "eternityDilation-dilation1", branch: "eternityDilation", lane: 3, position: 1, cost: 12,
      name: "Dilation I",
      description: "Gain 10x DT, and the 2x DT upgrade is 10% stronger. " +
        "Keeps the STP and TP1 Perks.",
      perks: [17, 80],
    },
    {
      id: "eternityDilation-dilation2", branch: "eternityDilation", lane: 3, position: 2, cost: 20,
      name: "Dilation II",
      description: "The 2nd Dilation Upgrade is stronger, up to 25 purchases. " +
        "Keeps the TP2 and TP3 Perks.",
      perks: [81, 82],
    },
    {
      id: "eternityDilation-dilation3", branch: "eternityDilation", lane: 3, position: 3, cost: 30,
      name: "Dilation III",
      description: "TP gain is multiplied by 1.2 per purchase of the 3rd Dilation Upgrade. " +
        "Keeps the TP4 and TGR Perks.",
      perks: [83, 52],
    },
    // Reality & Celestial branch (410 Grid total, designed by 瑞規
    // 2026-12-22; the final Pelle & Metaverse branch is not yet designed)
    {
      id: "realityCelestial-root", branch: "realityCelestial", lane: 0, position: 0, cost: 20,
      name: "Reality & Celestial",
      description: "Glyph level is multiplied by 1.05. " +
        "Each upgrade bought in this branch multiplies Reality Machine gain by 5. " +
        "Keeps the START and REAL Perks.",
      perks: [0, 46],
    },
    {
      id: "realityCelestial-cost1", branch: "realityCelestial", lane: 1, position: 1, cost: 30,
      name: "No Spending I",
      description: "Purchases that cost Antimatter or Infinity Points no longer spend them " +
        "(you must still hold the cost). Antimatter Galaxy requirement base is reduced by 4 again.",
      perks: [],
    },
    {
      id: "realityCelestial-cost2", branch: "realityCelestial", lane: 1, position: 2, cost: 45,
      name: "No Spending II",
      description: "Purchases that cost Eternity Points no longer spend them " +
        "(you must still hold the cost). Dimension Boost requirement base is reduced by 1.",
      perks: [],
    },
    {
      id: "realityCelestial-cost3", branch: "realityCelestial", lane: 1, position: 3, cost: 55,
      name: "No Spending III",
      description: "Reality Upgrades and Imaginary Upgrades no longer spend Reality Machines " +
        "or Imaginary Machines. Glyph level is multiplied by 1.1 after instability.",
      perks: [],
    },
    {
      id: "realityCelestial-perk1", branch: "realityCelestial", lane: 2, position: 1, cost: 30,
      name: "Perk I",
      description: "Your total Perk Points earned this Metaverse run multiply Tachyon Particle " +
        "and Dilated Time gain. " +
        "Keeps the TGR, DAU and DAS Perks.",
      perks: [52, 100, 103],
    },
    {
      id: "realityCelestial-perk2", branch: "realityCelestial", lane: 2, position: 2, cost: 45,
      name: "Perk II",
      description: "Your total Perk Points earned this Metaverse run ^0.5 multiply Reality " +
        "Machine gain, and the " +
        "2nd and 3rd rows of Reality Upgrades have no Requirements. " +
        "Keeps the DU1, DU2 and ATT Perks.",
      perks: [42, 43, 44],
    },
    {
      id: "realityCelestial-perk3", branch: "realityCelestial", lane: 2, position: 3, cost: 55,
      name: "Perk III",
      description: "Glyph level is multiplied by " +
        "min(1 + log15(total Perk Points earned this Metaverse run) / 10, 1.5) " +
        "before instability. Keeps all Perks.",
      // All 48 Perk ids; purchaseNode refunds Perk Points spent on them.
      perks: [0, 10, 12, 13, 14, 15, 16, 17, 30, 31, 40, 41, 42, 43, 44, 45, 46, 51, 52, 53,
        54, 55, 56, 57, 60, 61, 62, 70, 71, 72, 73, 80, 81, 82, 83, 100, 101, 102, 103, 104,
        105, 106, 107, 201, 202, 203, 204, 205],
    },
    {
      id: "realityCelestial-celestial1", branch: "realityCelestial", lane: 3, position: 1, cost: 30,
      name: "Celestial I",
      description: "Ra's Recollection upgrades are automatically bought for free once you have enough Memories. " +
        "All Dark Matter Dimensions produce 5x Dark Matter.",
      perks: [],
    },
    {
      id: "realityCelestial-celestial2", branch: "realityCelestial", lane: 3, position: 2, cost: 45,
      name: "Celestial II",
      description: "Ra's Fragmentation upgrades are automatically bought for free once you have enough Memories. " +
        "Dark Matter gain is multiplied by 20.",
      perks: [],
    },
    {
      id: "realityCelestial-celestial3", branch: "realityCelestial", lane: 3, position: 3, cost: 55,
      name: "Celestial III",
      description: "Ra's Celestial levels are automatically bought for free once you have enough Memories. " +
        "Dark Matter gain is multiplied by log2(Dark Matter) ^1.5.",
      perks: [],
    },
  ],

  treeNode(id) {
    return this.treeNodes.find(node => node.id === id);
  },

  isNodePurchased(id) {
    return Boolean(this.state.treePurchases?.[id]);
  },

  nodeRequirement(id) {
    const node = this.treeNode(id);
    if (!node || node.lane === 0) return null;
    if (node.position === 1) return `${node.branch}-root`;
    return this.treeNodes.find(other =>
      other.branch === node.branch && other.lane === node.lane &&
      other.position === node.position - 1)?.id ?? null;
  },

  canPurchaseNode(id) {
    const node = this.treeNode(id);
    if (!node || this.isNodePurchased(id) || this.grid < node.cost) return false;
    const requirement = this.nodeRequirement(id);
    return requirement === null || this.isNodePurchased(requirement);
  },

  purchaseNode(id) {
    if (!this.canPurchaseNode(id)) return false;
    const node = this.treeNode(id);
    // Remember which granted Perks were already effective, so their
    // onPurchased side effects only run for newly granted Perks.
    const newlyGranted = node.perks
      .map(perkId => Perks.find(perkId))
      .filter(perk => perk && !perk.isBought);
    const alreadyBoughtWithPP = node.perks
      .map(perkId => Perks.find(perkId))
      .filter(perk => perk && player.reality.perks.has(perk.id));
    this.state.grid -= node.cost;
    this.state.treePurchases[id] = true;
    // A Perk bought with Perk Points that a Grid node now keeps is refunded,
    // since the Grid grant makes the PP purchase redundant.
    for (const perk of alreadyBoughtWithPP) {
      player.reality.perks.delete(perk.id);
      Currency.perkPoints.add(1);
    }
    for (const perk of newlyGranted) {
      perk.onPurchased();
    }
    GameCache.buyablePerks.invalidate();
    GameCache.achievementPeriod.invalidate();
    return true;
  },

  // Perk id -> granting node ids, built once for the hot isBought path.
  // A Perk can be kept by more than one node (ACH1 by Achievement I and III).
  get gridPerkNodeMap() {
    if (!this._gridPerkNodeMap) {
      this._gridPerkNodeMap = {};
      for (const node of this.treeNodes) {
        for (const perkId of node.perks) {
          if (!this._gridPerkNodeMap[perkId]) this._gridPerkNodeMap[perkId] = [];
          this._gridPerkNodeMap[perkId].push(node.id);
        }
      }
    }
    return this._gridPerkNodeMap;
  },

  hasGridPerk(perkId) {
    const nodeIds = this.gridPerkNodeMap[perkId];
    return nodeIds !== undefined && nodeIds.some(nodeId => this.isNodePurchased(nodeId));
  },

  branchPurchasedCount(branchKey) {
    return this.treeNodes.countWhere(node =>
      node.branch === branchKey && this.isNodePurchased(node.id));
  },

  // Branch root effects: each purchased node in the branch (including the
  // root itself) multiplies IP/EP gain.
  get ipGainMultiplier() {
    return Math.pow(4, this.branchPurchasedCount("antimatterInfinity"));
  },

  get epGainMultiplier() {
    return Math.pow(3, this.branchPurchasedCount("eternityDilation"));
  },

  get ipFormulaDivisor() {
    return this.isNodePurchased("antimatterInfinity-root") ? 275 : 308;
  },

  get epFormulaDivisor() {
    return this.isNodePurchased("eternityDilation-root") ? 295 : 308;
  },

  get dimboostStrengthMultiplier() {
    return this.isNodePurchased("antimatterInfinity-antimatter1")
      ? Math.pow(10, this.count)
      : 1;
  },

  get galaxyRequirementIncreaseReduction() {
    // Antimatter II and No Spending I each reduce the base by 4, stacking.
    let reduction = 0;
    if (this.isNodePurchased("antimatterInfinity-antimatter2")) reduction += 4;
    if (this.isNodePurchased("realityCelestial-cost1")) reduction += 4;
    return reduction;
  },

  // No Spending II: Dimension Boost requirement base reduced by 1
  // (see DimBoost.requirement in dimboost.js).
  get dimboostRequirementReduction() {
    return this.isNodePurchased("realityCelestial-cost2") ? 1 : 0;
  },

  get dimboostInfinityDimensionExponent() {
    return this.isNodePurchased("antimatterInfinity-antimatter3") ? 0.05 : 0;
  },

  // Highest purchased Achievement-lane tier (0 = none).
  get achievementRegainTier() {
    if (this.isNodePurchased("antimatterInfinity-achievement3")) return 3;
    if (this.isNodePurchased("antimatterInfinity-achievement2")) return 2;
    if (this.isNodePurchased("antimatterInfinity-achievement1")) return 1;
    return 0;
  },

  // Achievement regain from the Achievement lane (simplified by 瑞規
  // 2026-12-21, explicitly on a real-time basis): the highest purchased
  // tier sets a single period — 1 day / 6 hours / 1 hour — which applies
  // both up to Achievement 138 and, after the first Reality, up to
  // Achievement 178, with no Reality-count scaling. Accumulation uses
  // real elapsed time (see Achievements.autoAchieveUpdate), so game
  // speed, the boosted-speed boost, Black Holes and EC12 do not affect
  // it; offline time counts at its real elapsed rate, matching the
  // Auto-EC accumulator convention.
  achievementRegainPeriodMs() {
    const tier = this.achievementRegainTier;
    if (tier === 0) return Infinity;
    return [0, 86400, 21600, 3600][tier] * 1000;
  },

  // Next Achievement the lane will regain, in number order. Before the
  // first Reality only Achievements up to 138 are eligible; afterwards
  // the range extends to 178.
  get nextAchievementRegainTarget() {
    if (this.achievementRegainTier === 0) return undefined;
    const maxId = Currency.realities.value > 0 ? 178 : 138;
    return Achievements.all.find(achievement =>
      achievement.id <= maxId && !achievement.isUnlocked);
  },

  get replicantiChanceMultiplier() {
    return this.isNodePurchased("antimatterInfinity-infinity1") ? 10 : 1;
  },

  get replicantiSpeedMultiplier() {
    return this.isNodePurchased("antimatterInfinity-infinity2") ? 10 : 1;
  },

  get keepDimboostAndInfinityPower() {
    return this.isNodePurchased("antimatterInfinity-infinity3");
  },

  // Base of the repeatable EP multiplier upgrade: 5x per purchase, or
  // 10x per purchase with Eternity I.
  get epMultBase() {
    return this.isNodePurchased("eternityDilation-eternity1") ? 10 : 5;
  },

  // Eternity I: Time Shards survive Eternity (the caller excludes ECs).
  get keepTimeShardsOnEternity() {
    return this.isNodePurchased("eternityDilation-eternity1");
  },

  // Eternity III: free Tickspeed requirement multiplier per upgrade,
  // replacing the vanilla 1.33 (1.25 with TS171) in FreeTickspeed.fromShards.
  get freeTickspeedRequirementMultiplier() {
    return this.isNodePurchased("eternityDilation-eternity3") ? 1.225 : undefined;
  },

  get autoECGameSpeedExponent() {
    return this.isNodePurchased("eternityDilation-ec1") ? 0.4 : 0.1;
  },

  // Eternity Challenge III: EC2/EC4/EC9 reward caps are raised to the
  // 10th power (e100/e200/e400 become e1000/e2000/e4000).
  get ecRewardCapsRaised() {
    return this.isNodePurchased("eternityDilation-ec3");
  },

  get ecMaxCompletions() {
    if (this.isNodePurchased("eternityDilation-ec3")) return 10;
    if (this.isNodePurchased("eternityDilation-ec2")) return 7;
    return 5;
  },

  get dilatedTimeGainMultiplier() {
    return this.isNodePurchased("eternityDilation-dilation1") ? 10 : 1;
  },

  get dilationUpgrade1BaseMultiplier() {
    return this.isNodePurchased("eternityDilation-dilation1") ? 1.1 : 1;
  },

  get dilationUpgrade2Stronger() {
    return this.isNodePurchased("eternityDilation-dilation2");
  },

  get tpGainPerDilationUpgrade3() {
    return this.isNodePurchased("eternityDilation-dilation3") ? 1.2 : 1;
  },

  // Reality & Celestial branch root: each purchased node in the branch
  // (including the root itself) multiplies RM gain by 5.
  get realityCelestialRmMultiplier() {
    return Math.pow(5, this.branchPurchasedCount("realityCelestial"));
  },

  // Glyph level multipliers from this branch: the root's x1.05 and
  // Perk III's PP-based factor apply before instability; No Spending
  // III's x1.1 applies after instability (see getGlyphLevelInputs).
  get glyphLevelPreInstabilityMultiplier() {
    let multiplier = 1;
    if (this.isNodePurchased("realityCelestial-root")) multiplier *= 1.05;
    if (this.isNodePurchased("realityCelestial-perk3")) {
      multiplier *= Math.max(1,
        Math.min(1 + Math.log(Math.max(1, this.totalPerkPoints)) / Math.log(15) / 10, 1.5));
    }
    return multiplier;
  },

  get glyphLevelPostInstabilityMultiplier() {
    return this.isNodePurchased("realityCelestial-cost3") ? 1.1 : 1;
  },

  // Total Perk Points earned this Metaverse run: a cumulative counter
  // that never decreases when PP is spent (Perks, Teresa's Perk Shop,
  // V hexes), but resets to 0 on Metaverse entry (see enter()).
  // Existing saves from before the counter
  // existed initialize it to unspent PP plus PP spent on owned Perks
  // (each Perk costs 1 PP); past Teresa/V spending is unrecoverable.
  // The max() baseline keeps that initialization even if a save reaches
  // this getter before the load-time initialization runs.
  get totalPerkPoints() {
    return Math.max(this.state.totalPerkPointsEarned ?? 0,
      Currency.perkPoints.value + player.reality.perks.size);
  },

  // Earn Perk Points: the only path that increases the cumulative
  // counter. Refunds (Grid keep-Perk refund, Teresa music Glyph refund)
  // add PP directly via Currency.perkPoints and do not count as earning.
  gainPerkPoints(amount) {
    if (amount > 0) this.state.totalPerkPointsEarned = this.totalPerkPoints + amount;
    Currency.perkPoints.add(amount);
  },

  // Load-time initialization for existing saves (see totalPerkPoints).
  initializeTotalPerkPointsEarned() {
    this.state.totalPerkPointsEarned = this.totalPerkPoints;
  },

  // Perk I: total PP multiplies TP and DT gain.
  get perkPointTpDtMultiplier() {
    return this.isNodePurchased("realityCelestial-perk1")
      ? Math.max(1, this.totalPerkPoints)
      : 1;
  },

  // Perk II: total PP^0.5 multiplies RM gain.
  get perkPointRmMultiplier() {
    return this.isNodePurchased("realityCelestial-perk2")
      ? Math.max(1, Math.sqrt(this.totalPerkPoints))
      : 1;
  },

  // Perk II: 2nd/3rd row Reality Upgrades lose their Requirements.
  get realityUpgradeRequirementsRemoved() {
    return this.isNodePurchased("realityCelestial-perk2");
  },

  // No Spending lane: purchases in these currencies keep their cost
  // scaling and holding requirement, but do not consume the currency.
  get noSpendAntimatterAndIP() {
    return this.isNodePurchased("realityCelestial-cost1");
  },

  get noSpendEP() {
    return this.isNodePurchased("realityCelestial-cost2");
  },

  get noSpendMachines() {
    return this.isNodePurchased("realityCelestial-cost3");
  },

  // Whether purchases in this currency are no-spend under the No
  // Spending lane. Reality/Imaginary Upgrades (RM/iM) are handled by
  // their own state classes, since other RM spenders (e.g. Teresa's
  // pour) must still spend.
  isNoSpendCurrency(currency) {
    if (currency === Currency.antimatter || currency === Currency.infinityPoints) {
      return this.noSpendAntimatterAndIP;
    }
    if (currency === Currency.eternityPoints) return this.noSpendEP;
    return false;
  },

  // Celestial lane: Ra auto-purchases and Dark Matter multipliers.
  get autoBuyRaRecollection() {
    return this.isNodePurchased("realityCelestial-celestial1");
  },

  get autoBuyRaFragmentation() {
    return this.isNodePurchased("realityCelestial-celestial2");
  },

  get autoBuyRaLevels() {
    return this.isNodePurchased("realityCelestial-celestial3");
  },

  // Celestial I: all Dark Matter Dimensions produce 5x Dark Matter
  // (per-tier, in powerDM; compounds through the DMD cascade).
  get darkMatterDimensionMultiplier() {
    return this.isNodePurchased("realityCelestial-celestial1") ? 5 : 1;
  },

  // Celestial II/III: final Dark Matter gain multipliers (applied at
  // the tier-1 Currency.darkMatter.add), stacking with each other.
  get darkMatterGainMultiplier() {
    let multiplier = 1;
    if (this.isNodePurchased("realityCelestial-celestial2")) multiplier *= 20;
    if (this.isNodePurchased("realityCelestial-celestial3")) {
      const darkMatter = Currency.darkMatter.value;
      const log = darkMatter.gt(1) ? darkMatter.log10() / Math.log10(2) : 0;
      multiplier *= Math.max(1, Math.pow(Math.max(0, log), 1.5));
    }
    return multiplier;
  },

  get state() {
    return player.metaverse;
  },

  get count() {
    return this.state.count;
  },

  // Metaverse-count rewards (decided 2026-12-16, Ra Memory added
  // 2026-12-20): each Metaverse entry permanently doubles Reality Machine
  // gain, grants one extra Perk Point per Reality, adds one Glyph level,
  // and multiplies Ra Memory gain by 1.5. At count n these are x2^n RM
  // gain (applied in MachineHandler.realityMachineMultiplier, so uncapped
  // RM and the iM cap derived from it include it), +n Perk Points per
  // Reality (giveRealityRewards in reality.js), +n Glyph levels (added
  // after the instability softcaps in getGlyphLevelInputs), and x1.5^n
  // Ra Memory gain (Ra.productionPerMemoryChunk; Memory Chunks unaffected).
  get realityMachineMultiplier() {
    return Math.pow(2, this.count);
  },

  get perkPointsPerReality() {
    return this.count;
  },

  get glyphLevelBonus() {
    return this.count;
  },

  get raMemoryMultiplier() {
    return Math.pow(1.5, this.count);
  },

  get grid() {
    return this.state.grid;
  },

  get totalGrid() {
    return this.state.totalGrid;
  },

  get isUnlocked() {
    return this.count > 0;
  },

  // First-run benchmark for calibrating the Grid formula: a maximum
  // pre-Pelle Antimatter exponent of 1e14 (i.e. e1e14 Antimatter).
  gridBenchmarkExponent: 1e14,

  // Grid gain depends only on the maximum Antimatter reached before Pelle.
  // The record is updated continuously while not doomed (see the antimatter
  // currency setter) and once more when Pelle is first entered; anything
  // gained while doomed does not count.
  updateMaxPrePelleAntimatter(value = player.antimatter) {
    if (Pelle.isDoomed) return;
    const current = new Decimal(this.state.maxPrePelleAntimatter ?? 0);
    if (new Decimal(value).gt(current)) {
      this.state.maxPrePelleAntimatter = new Decimal(value);
    }
  },

  get maxPrePelleAntimatter() {
    const recorded = new Decimal(this.state.maxPrePelleAntimatter ?? 0);
    if (recorded.gt(0) || Pelle.isDoomed) return recorded;
    // Saves from before this record existed fall back to the best available
    // current-run maximum until the record catches up.
    return player.records.thisReality.maxAM.max(player.antimatter);
  },

  // Grid formula (decided 2026-12-13): the first Metaverse entry grants a
  // fixed 10 Grid. From the second entry on, with x = exponent of the
  // maximum pre-Pelle Antimatter and benchmark B = 1e14, the gain is
  // 10 * (x' / B)^1.5, where x' softcaps the part of x above the benchmark:
  // x' = B + sqrt((x - B) * B) for x > B. Achievements are not a factor,
  // and the Metaverse count only distinguishes the fixed first grant.
  gridGainFor(antimatter) {
    if (this.count === 0) return 10;
    const exponent = new Decimal(antimatter).log10();
    if (!Number.isFinite(exponent) || exponent <= 0) return 0;
    const benchmark = this.gridBenchmarkExponent;
    const effectiveExponent = exponent > benchmark
      ? benchmark + Math.sqrt((exponent - benchmark) * benchmark)
      : exponent;
    return Math.floor(10 * Math.pow(effectiveExponent / benchmark, 1.5));
  },

  get pendingGridGain() {
    return this.gridGainFor(this.maxPrePelleAntimatter);
  },

  get galaxies() {
    return player.galaxies;
  },

  // Galaxy Groups are claimed manually (decided 2026-12-13): pressing the
  // claim button grants one Group and performs an Eternity reset. Claimed
  // Groups reset on a Metaverse reset, and (decided by 瑞規 2026-12-21)
  // on each Reality until Achievement 146 "Perks of living" is obtained;
  // after that they persist across Realities. Thresholds for the n-th Group:
  // 1st at 0 Galaxies, then +40 Galaxies each up to the 21st at 800, then
  // doubling: 22nd at 1600, 23rd at 3200, 24th at 6400, ... Groups claimed
  // at a threshold of 800 or more are Distant Galaxy Groups.
  get galaxyGroups() {
    return this.state.galaxyGroups ?? 0;
  },

  // Pelle nerfs Galaxy Groups: while Doomed, the count used for all
  // effects (Distant count, bonuses, Remnants, Reality/PP gains) is the
  // square root of the actual count. Claiming and Achievements still
  // use the actual count.
  get effectiveGalaxyGroups() {
    return Pelle.isDoomed ? Math.sqrt(this.galaxyGroups) : this.galaxyGroups;
  },

  get distantGalaxyGroups() {
    return Math.max(0, this.effectiveGalaxyGroups - 20);
  },

  galaxyGroupThreshold(groupNumber) {
    // Achievement 193 reward: thresholds shrink to +36 Galaxies each up
    // to the 21st (720), then x1.9 per Distant Group instead of x2.
    if (Achievement(193).isUnlocked) {
      if (groupNumber <= 21) return (groupNumber - 1) * 36;
      return Math.ceil(720 * Math.pow(1.9, groupNumber - 21));
    }
    if (groupNumber <= 21) return (groupNumber - 1) * 40;
    return 800 * Math.pow(2, groupNumber - 21);
  },

  get nextGalaxyGroupAt() {
    return this.galaxyGroupThreshold(this.galaxyGroups + 1);
  },

  get nextGalaxyGroupIsDistant() {
    return this.galaxyGroups >= 20;
  },

  get canClaimGalaxyGroup() {
    return this.isUnlocked && this.galaxies >= this.nextGalaxyGroupAt;
  },

  // Called on an actual Reality (not on reset-only Reality-content
  // resets such as celestial runs, glyph undo/swap, or Armageddon).
  resetGalaxyGroupsOnReality() {
    if (!Achievement(146).isUnlocked) this.state.galaxyGroups = 0;
  },

  // Entering Pelle (initial Dooming) always resets Galaxy Groups, even
  // after Achievement 146 is obtained (decided by 瑞規 2026-12-21).
  // Armageddon does not.
  resetGalaxyGroupsOnPelleEntry() {
    this.state.galaxyGroups = 0;
  },

  claimGalaxyGroup() {
    if (!this.canClaimGalaxyGroup) return false;
    this.state.galaxyGroups = this.galaxyGroups + 1;
    // Claiming performs an Eternity reset: a normal Eternity (with rewards)
    // when eligible, otherwise a forced reset without rewards. Claiming in
    // Pelle must not trigger the Eternity Pelle Strike (decided by 瑞規
    // 2026-12-22); it triggers on the next ordinary Eternity instead.
    const resetDone = Player.canEternity
      ? eternity(false, false, { suppressPelleStrike: true })
      : eternity(true, false, { suppressPelleStrike: true });
    if (!resetDone) {
      this.state.galaxyGroups--;
      return false;
    }
    return true;
  },

  // Effective Galaxies granted for tickspeed by Groups claimed in the
  // current Metaverse run. Distant Groups grant an additional bonus on
  // top of the normal per-Group value. The per-Group Antimatter Galaxy
  // strength multiplier also applies to this bonus.
  // Group bonus before the strength multiplier, as a raw Galaxy count
  // for display in the Multiplier Breakdown (like the other Galaxy
  // types, which show their count and strength separately).
  get groupBaseGalaxyBonus() {
    return this.effectiveGalaxyGroups * this.groupEffectiveGalaxies +
      this.distantGalaxyGroups * this.distantGroupBonusEffectiveGalaxies;
  },

  get groupEffectiveGalaxyBonus() {
    return this.groupBaseGalaxyBonus * this.antimatterGalaxyStrengthMultiplier;
  },

  get effectiveGalaxyBonus() {
    return this.groupEffectiveGalaxyBonus;
  },

  // Multiplier applied to Antimatter Galaxies (including Galaxy Generator
  // Galaxies, which the game counts as Antimatter Galaxies) and to the
  // Group effective-Galaxy bonus in the tickspeed calculation.
  // Replicanti and Tachyon Galaxies are not strengthened.
  get gridGalaxyStrengthMultiplier() {
    return this.isNodePurchased("eternityDilation-eternity2") ? 1.1 : 1;
  },

  get antimatterGalaxyStrengthMultiplier() {
    const groupStrength = 1 + this.effectiveGalaxyGroups * this.antimatterGalaxyStrengthPerGroup;
    return groupStrength * this.gridGalaxyStrengthMultiplier;
  },

  // Antimatter Galaxies as counted by the game, including Galaxy Generator
  // Galaxies. This differs from the claim-threshold count above, which
  // uses only player.galaxies.
  get antimatterGalaxies() {
    return player.galaxies + GalaxyGenerator.galaxies;
  },

  // Antimatter Galaxies after the per-Group strength multiplier, expressed
  // in the same effective-Galaxy notation as the Group bonus.
  get effectiveAntimatterGalaxies() {
    return this.antimatterGalaxies * this.antimatterGalaxyStrengthMultiplier;
  },

  // Permanent (post-Metaverse) Achievements persist across Metaverse resets
  // and merge into the main Achievement multiplier; see Achievements.power.
  unlockPermanentAchievement(id) {
    if (this.state.permanentAchievements.includes(id)) return false;
    this.state.permanentAchievements.push(id);
    Achievements._power.invalidate();
    return true;
  },

  // Galaxy Clusters were removed on 2026-12-15 (too overpowered; to be
  // re-released later under a different means/criteria). The dormant
  // counts in existing saves are forced to 0 on load and on Metaverse
  // entry, rather than carried over.
  zeroGalaxyClusters(state = this.state) {
    if (!state) return;
    state.galaxyClusters = 0;
    state.galaxyClustersThisRun = 0;
  },

  // The Metaverse reset: gain Grid, then restart the whole game with the
  // usual New Game carryovers plus the Metaverse state (see
  // NG.restartWithCarryover). Vanilla Achievements reset with everything
  // else; permanent Achievements and tree purchases persist.
  enter() {
    const gain = this.pendingGridGain;
    // Restart first and only then apply the Grid gain to the carried-over
    // Metaverse state (NG.restartWithCarryover keeps the same object), so
    // that a failure during the restart cannot leave the count/Grid
    // incremented without the reset actually happening.
    NG.startNewGame();
    // Skip the vanilla credits-rollback animation: it leaves endState at
    // 15 (ending overlay, END numbers, Enter button) until gameLoop
    // winds it down, and if anything throws in that window the overlay
    // never clears even though the reset itself already happened.
    // A Metaverse entry goes straight to the fresh game instead.
    GameEnd.removeAdditionalEnd = false;
    GameEnd.additionalEnd = 0;
    Tab.dimensions.show(true);
    // The sidebar currency selection is carried over in options; reset it
    // so it does not keep showing the pre-reset currency (e.g. END EP).
    player.options.sidebarResourceID = 0;
    this.state.count++;
    this.state.grid += gain;
    this.state.totalGrid += gain;
    // Decimal, not DC: DC is not a global in this module, and referencing
    // it threw here, aborting the rest of enter() (Groups/PP/ACHNR resets).
    this.state.maxPrePelleAntimatter = new Decimal(0);
    // Galaxy Groups reset each Metaverse run.
    this.state.galaxyGroups = 0;
    this.zeroGalaxyClusters();
    // The cumulative Perk Points counter is per Metaverse run: it never
    // decreases when PP is spent within a run, but resets here. The
    // totalPerkPoints getter's unspent-plus-owned floor cannot resurrect
    // it after the reset, since the new run starts with 0 PP and no
    // PP-bought Perks (Grid-kept Perks are virtual, and their refunds
    // only happen on node purchase, never counting as earning).
    this.state.totalPerkPointsEarned = 0;
    // The Metaverse Time Study variant can be reallocated only on a
    // Metaverse reset, not on Reality.
    this.state.timeStudies.canRespec = true;
    // Grid-kept Perks apply from the start of the new run. SAM and ACHNR
    // need their start-of-run side effects applied explicitly; SIP/SEP/STP
    // flow through their normal starting-value/unlock paths.
    if (this.hasGridPerk(10)) Currency.antimatter.bumpTo(5e130);
    if (this.hasGridPerk(205)) {
      if (Achievements.preReality.some(a => !a.isUnlocked)) {
        player.reality.gainedAutoAchievements = true;
      }
      for (const achievement of Achievements.preReality) {
        achievement.unlock(true);
      }
    }
    // Persist the post-reset state (count, Grid, Galaxy Groups = 0)
    // immediately instead of relying on the delayed save in
    // NG.startNewGame, which a reload or another tab's autosave could
    // otherwise race with.
    GameStorage.save(true);
    return gain;
  },
};
