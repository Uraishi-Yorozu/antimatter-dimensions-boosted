<script>
export default {
  name: "MetaverseMainTab",
  data() {
    return {
      count: 0,
      grid: 0,
      totalGrid: 0,
      pendingGridGain: 0,
      maxPrePelleAntimatter: new Decimal(0),
      galaxies: 0,
      galaxyGroups: 0,
      distantGalaxyGroups: 0,
      galaxyClusters: 0,
      galaxyClustersThisRun: 0,
      groupEffectiveGalaxyBonus: 0,
      clusterEffectiveGalaxyBonus: 0,
      effectiveGalaxyBonus: 0,
      antimatterGalaxyStrengthBonus: 0,
      nextGalaxyGroupAt: 0,
      nextGalaxyGroupIsDistant: false,
      canClaimGalaxyGroup: false,
      groupsPerCluster: 0,
      clusterEffectCap: 0,
    };
  },
  methods: {
    update() {
      this.count = Metaverse.count;
      this.grid = Metaverse.grid;
      this.totalGrid = Metaverse.totalGrid;
      this.pendingGridGain = Metaverse.pendingGridGain;
      this.maxPrePelleAntimatter.copyFrom(Metaverse.maxPrePelleAntimatter);
      this.galaxies = Metaverse.galaxies;
      this.galaxyGroups = Metaverse.galaxyGroups;
      this.distantGalaxyGroups = Metaverse.distantGalaxyGroups;
      this.galaxyClusters = Metaverse.galaxyClusters;
      this.galaxyClustersThisRun = Metaverse.galaxyClustersThisRun;
      this.groupEffectiveGalaxyBonus = Metaverse.groupEffectiveGalaxyBonus;
      this.clusterEffectiveGalaxyBonus = Metaverse.clusterEffectiveGalaxyBonus;
      this.effectiveGalaxyBonus = Metaverse.effectiveGalaxyBonus;
      this.antimatterGalaxyStrengthBonus = Metaverse.antimatterGalaxyStrengthMultiplier - 1;
      this.nextGalaxyGroupAt = Metaverse.nextGalaxyGroupAt;
      this.nextGalaxyGroupIsDistant = Metaverse.nextGalaxyGroupIsDistant;
      this.canClaimGalaxyGroup = Metaverse.canClaimGalaxyGroup;
      this.groupsPerCluster = Metaverse.groupsPerCluster;
      this.clusterEffectCap = Metaverse.clusterEffectCap;
    },
    claimGalaxyGroup() {
      Metaverse.claimGalaxyGroup();
      this.update();
    },
  },
};
</script>

<template>
  <div class="l-metaverse-tab">
    <h2>Metaverse</h2>
    <div>
      You have entered the Metaverse {{ quantifyInt("time", count) }}.
    </div>
    <div>
      You have {{ formatInt(grid) }} Grid ({{ formatInt(totalGrid) }} total earned).
    </div>
    <br>
    <div>
      Defeating Pelle and entering the Metaverse again would currently grant
      {{ formatInt(pendingGridGain) }} Grid, based only on the
      maximum of {{ format(maxPrePelleAntimatter) }} Antimatter reached before Pelle.
      (The first entry grants a fixed 10 Grid; later entries scale with the
      maximum pre-Pelle Antimatter exponent, softcapped above e1e14.)
    </div>
    <br>
    <h3>Galaxy structure</h3>
    <div>
      You have {{ formatInt(galaxies) }} Antimatter Galaxies,
      {{ quantifyInt("Galaxy Group", galaxyGroups) }}
      <span v-if="distantGalaxyGroups">
        (including {{ quantifyInt("Distant Galaxy Group", distantGalaxyGroups) }})
      </span>
      and {{ quantifyInt("Galaxy Cluster", galaxyClusters) }}.
    </div>
    <br>
    <button
      class="c-metaverse-claim-button"
      :disabled="!canClaimGalaxyGroup"
      @click="claimGalaxyGroup"
    >
      Claim {{ nextGalaxyGroupIsDistant ? "Distant Galaxy Group" : "Galaxy Group" }}
      (requires {{ formatInt(nextGalaxyGroupAt) }} Galaxies, resets Eternity)
    </button>
    <div>
      Each Galaxy Group counts as +1 effective Galaxy for tickspeed;
      Distant Galaxy Groups count as an additional +4.
      A Galaxy Cluster forms every {{ formatInt(groupsPerCluster) }} Groups,
      persists across Metaverse resets, and counts as +2 effective Galaxies,
      up to {{ formatInt(clusterEffectCap) }} Clusters.
      Galaxy Groups currently grant +{{ formatFloat(groupEffectiveGalaxyBonus, 2) }} effective Galaxies
      and Galaxy Clusters grant +{{ formatFloat(clusterEffectiveGalaxyBonus, 2) }},
      for +{{ formatFloat(effectiveGalaxyBonus, 2) }} total.
      Antimatter Galaxies are {{ formatPercents(antimatterGalaxyStrengthBonus) }} stronger
      based on your Galaxy Groups (Replicanti Galaxies are not affected).
      The Group/Cluster bonus above includes the same strengthening.
      You have formed {{ quantifyInt("Galaxy Cluster", galaxyClustersThisRun) }}
      in this Metaverse run.
      (Galaxy Groups reset on a Metaverse reset; Galaxy Clusters persist.)
    </div>
  </div>
</template>

<style scoped>
.l-metaverse-tab {
  max-width: 90rem;
  margin: 0 auto;
  padding: 1rem;
  text-align: center;
  background: var(--color-metaverse--dark);
  color: var(--color-metaverse--light);
  border: 0.2rem solid var(--color-metaverse--base);
  border-radius: var(--var-border-radius, 0.5rem);
}

.l-metaverse-tab h2,
.l-metaverse-tab h3 {
  color: var(--color-metaverse--accent);
}

.c-metaverse-claim-button {
  font-family: Typewriter;
  padding: 1rem;
  background: var(--color-metaverse--base);
  color: var(--color-metaverse--light);
  border: 0.2rem solid var(--color-metaverse--accent);
  border-radius: var(--var-border-radius, 0.5rem);
  cursor: pointer;
}

.c-metaverse-claim-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
