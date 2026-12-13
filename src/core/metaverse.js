// "Antimatter Dimensions boosted" mod: the Metaverse layer.
//
// Persistent state, the reset itself, Grid gain, Galaxy Group/Cluster
// effects, and display helpers for the Metaverse tab. Tree nodes and the
// Metaverse Time Study variant are still undecided.
export const Metaverse = {
  // The 4 permanent-tree branches, divided by progression stage (reduced
  // from the earlier 8-branch split on 2026-12-13).
  branches: [
    { key: "antimatterInfinity", name: "Antimatter & Infinity" },
    { key: "eternityDilation", name: "Eternity & Dilation" },
    { key: "realityPerks", name: "Reality & Perks" },
    { key: "celestialsPelle", name: "Celestials & Pelle" },
  ],

  // Galaxy Group/Cluster effects (decided 2026-12-14): Groups and Clusters
  // count as effective Galaxies for tickspeed, and each Group also makes
  // Antimatter Galaxies 1% stronger (Replicanti Galaxies are unaffected).
  // A Cluster forms every 2 claimed Groups, so claiming the 20th Group
  // (760 Galaxies) forms the 10th Cluster of the run. The Cluster effect
  // is capped so the permanent bonus stays finite.
  groupsPerCluster: 2,
  groupEffectiveGalaxies: 1,
  distantGroupBonusEffectiveGalaxies: 4,
  clusterEffectiveGalaxies: 2,
  clusterEffectCap: 20,
  antimatterGalaxyStrengthPerGroup: 0.01,

  get state() {
    return player.metaverse;
  },

  get count() {
    return this.state.count;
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
  // Groups reset on a Metaverse reset, while Galaxy Clusters persist
  // (decided 2026-12-13). Thresholds for the n-th Group:
  // 1st at 0 Galaxies, then +40 Galaxies each up to the 21st at 800, then
  // doubling: 22nd at 1600, 23rd at 3200, 24th at 6400, ... Groups claimed
  // at a threshold of 800 or more are Distant Galaxy Groups.
  get galaxyGroups() {
    return this.state.galaxyGroups ?? 0;
  },

  get distantGalaxyGroups() {
    return Math.max(0, this.galaxyGroups - 20);
  },

  galaxyGroupThreshold(groupNumber) {
    if (groupNumber <= 21) return (groupNumber - 1) * 40;
    return 800 * Math.pow(2, groupNumber - 21);
  },

  get nextGalaxyGroupAt() {
    return this.galaxyGroupThreshold(this.galaxyGroups + 1);
  },

  get nextGalaxyGroupIsDistant() {
    return this.nextGalaxyGroupAt >= 800;
  },

  get canClaimGalaxyGroup() {
    return this.isUnlocked && this.galaxies >= this.nextGalaxyGroupAt;
  },

  claimGalaxyGroup() {
    if (!this.canClaimGalaxyGroup) return false;
    this.state.galaxyGroups = this.galaxyGroups + 1;
    // Every groupsPerCluster-th claimed Group forms a permanent Cluster.
    const formedCluster = this.state.galaxyGroups % this.groupsPerCluster === 0;
    if (formedCluster) {
      this.state.galaxyClusters = this.galaxyClusters + 1;
      this.state.galaxyClustersThisRun = this.galaxyClustersThisRun + 1;
    }
    // Claiming performs an Eternity reset: a normal Eternity (with rewards)
    // when eligible, otherwise a forced reset without rewards
    const resetDone = Player.canEternity ? eternity() : eternity(true);
    if (!resetDone) {
      this.state.galaxyGroups--;
      if (formedCluster) {
        this.state.galaxyClusters--;
        this.state.galaxyClustersThisRun--;
      }
      return false;
    }
    return true;
  },

  get galaxyClusters() {
    // Clusters persist across Metaverse resets. The fallback covers saves
    // from before Clusters were stored separately.
    return this.state.galaxyClusters ?? Math.floor(this.galaxyGroups / this.groupsPerCluster);
  },

  get galaxyClustersThisRun() {
    return this.state.galaxyClustersThisRun ?? 0;
  },

  // Effective Galaxies granted for tickspeed by Groups claimed in the
  // current Metaverse run. Distant Groups grant an additional bonus on
  // top of the normal per-Group value. The per-Group Antimatter Galaxy
  // strength multiplier also applies to this bonus.
  get groupEffectiveGalaxyBonus() {
    return (this.galaxyGroups * this.groupEffectiveGalaxies +
      this.distantGalaxyGroups * this.distantGroupBonusEffectiveGalaxies) *
      this.antimatterGalaxyStrengthMultiplier;
  },

  // Effective Galaxies granted for tickspeed by permanent Clusters,
  // capped at clusterEffectCap Clusters. The per-Group Antimatter Galaxy
  // strength multiplier also applies to this bonus.
  get clusterEffectiveGalaxyBonus() {
    return Math.min(this.galaxyClusters, this.clusterEffectCap) * this.clusterEffectiveGalaxies *
      this.antimatterGalaxyStrengthMultiplier;
  },

  get effectiveGalaxyBonus() {
    return this.groupEffectiveGalaxyBonus + this.clusterEffectiveGalaxyBonus;
  },

  // Multiplier applied to Antimatter Galaxies (including Galaxy Generator
  // Galaxies, which the game counts as Antimatter Galaxies) and to the
  // Group/Cluster effective-Galaxy bonus in the tickspeed calculation.
  // Replicanti and Tachyon Galaxies are not strengthened.
  get antimatterGalaxyStrengthMultiplier() {
    return 1 + this.galaxyGroups * this.antimatterGalaxyStrengthPerGroup;
  },

  // Antimatter Galaxies as counted by the game, including Galaxy Generator
  // Galaxies. This differs from the claim-threshold count above, which
  // uses only player.galaxies.
  get antimatterGalaxies() {
    return player.galaxies + GalaxyGenerator.galaxies;
  },

  // Antimatter Galaxies after the per-Group strength multiplier, expressed
  // in the same effective-Galaxy notation as the Group/Cluster bonus.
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

  // The Metaverse reset: gain Grid, then restart the whole game with the
  // usual New Game carryovers plus the Metaverse state (see
  // NG.restartWithCarryover). Vanilla Achievements reset with everything
  // else; permanent Achievements and tree purchases persist.
  enter() {
    const gain = this.pendingGridGain;
    this.state.count++;
    this.state.grid += gain;
    this.state.totalGrid += gain;
    this.state.maxPrePelleAntimatter = DC.D0;
    // Galaxy Groups reset each Metaverse run; Galaxy Clusters persist.
    this.state.galaxyGroups = 0;
    this.state.galaxyClustersThisRun = 0;
    // The Metaverse Time Study variant can be reallocated only on a
    // Metaverse reset, not on Reality.
    this.state.timeStudies.canRespec = true;
    NG.startNewGame();
    return gain;
  },
};
