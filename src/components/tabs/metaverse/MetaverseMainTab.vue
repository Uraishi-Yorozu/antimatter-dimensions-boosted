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
      galaxyGroups: 0,
      realityMachineMultiplier: 1,
      perkPointsPerReality: 0,
      glyphLevelBonus: 0,
      raMemoryMultiplier: 1,
    };
  },
  methods: {
    update() {
      this.count = Metaverse.count;
      this.grid = Metaverse.grid;
      this.totalGrid = Metaverse.totalGrid;
      this.pendingGridGain = Metaverse.pendingGridGain;
      this.maxPrePelleAntimatter.copyFrom(Metaverse.maxPrePelleAntimatter);
      this.galaxyGroups = Metaverse.galaxyGroups;
      this.realityMachineMultiplier = Metaverse.realityMachineMultiplier;
      this.perkPointsPerReality = Metaverse.perkPointsPerReality;
      this.glyphLevelBonus = Metaverse.glyphLevelBonus;
      this.raMemoryMultiplier = Metaverse.raMemoryMultiplier;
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
    <div>
      You have {{ quantifyInt("Galaxy Group", galaxyGroups) }}.
      See the Galaxy Groups page to claim more.
    </div>
    <br>
    <h3>Metaverse Rewards</h3>
    <div>
      Based on your Metaverse count of {{ formatInt(count) }}:
    </div>
    <div>
      Reality Machine gain {{ formatX(realityMachineMultiplier) }}
      (x2 per Metaverse entry)
    </div>
    <div>
      +{{ formatInt(perkPointsPerReality) }} Perk Points per Reality
    </div>
    <div>
      +{{ formatInt(glyphLevelBonus) }} Glyph levels
    </div>
    <div>
      Ra Memory gain {{ formatX(raMemoryMultiplier, 2, 2) }}
      (x1.5 per Metaverse entry)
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
</style>
