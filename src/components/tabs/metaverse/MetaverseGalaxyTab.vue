<script>
export default {
  name: "MetaverseGalaxyTab",
  data() {
    return {
      galaxies: 0,
      galaxyGroups: 0,
      distantGalaxyGroups: 0,
      effectiveGalaxyBonus: 0,
      antimatterGalaxyStrengthBonus: 0,
      nextGalaxyGroupAt: 0,
      nextGalaxyGroupIsDistant: false,
      canClaimGalaxyGroup: false,
      isDoomed: false,
      effectiveGalaxyGroups: 0,
      groupStrengthBonus: 0,
      hasGridGalaxyStrength: false,
    };
  },
  computed: {
    distantText() {
      // Fractional in Pelle, where the effective count is square-rooted.
      return Number.isInteger(this.distantGalaxyGroups)
        ? quantifyInt("Distant Galaxy Group", this.distantGalaxyGroups)
        : quantify("Distant Galaxy Group", this.distantGalaxyGroups, 2, 2);
    },
  },
  methods: {
    update() {
      this.galaxies = Metaverse.galaxies;
      this.galaxyGroups = Metaverse.galaxyGroups;
      this.distantGalaxyGroups = Metaverse.distantGalaxyGroups;
      this.effectiveGalaxyBonus = Metaverse.effectiveGalaxyBonus;
      this.antimatterGalaxyStrengthBonus = Metaverse.antimatterGalaxyStrengthMultiplier - 1;
      this.nextGalaxyGroupAt = Metaverse.nextGalaxyGroupAt;
      this.nextGalaxyGroupIsDistant = Metaverse.nextGalaxyGroupIsDistant;
      this.canClaimGalaxyGroup = Metaverse.canClaimGalaxyGroup;
      this.isDoomed = Pelle.isDoomed;
      this.effectiveGalaxyGroups = Metaverse.effectiveGalaxyGroups;
      this.groupStrengthBonus =
        Metaverse.effectiveGalaxyGroups * Metaverse.antimatterGalaxyStrengthPerGroup;
      this.hasGridGalaxyStrength = Metaverse.gridGalaxyStrengthMultiplier > 1;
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
    <h2>Galaxy Groups</h2>
    <div>
      You have {{ formatInt(galaxies) }} Antimatter Galaxies and
      {{ quantifyInt("Galaxy Group", galaxyGroups) }}<span v-if="distantGalaxyGroups">
        (including {{ distantText }})
      </span>.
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
    <br>
    <br>
    <div>
      Each Galaxy Group counts as +1 effective Galaxy for tickspeed;
      Distant Galaxy Groups count as an additional +9, and each one
      held adds +1 to the Reality count gained per Reality and
      multiplies Perk Point gain.
      Galaxy Groups currently grant
      +{{ formatFloat(effectiveGalaxyBonus, 2) }} effective Galaxies.
      Antimatter Galaxies are {{ formatPercents(antimatterGalaxyStrengthBonus) }} stronger
      ({{ formatPercents(groupStrengthBonus) }} from your Galaxy Groups<span
        v-if="hasGridGalaxyStrength"
      >, and a further {{ formatX(1.1, 1, 1) }} from Grid Eternity II</span>;
      Replicanti Galaxies are not affected).
      The bonus above includes the same strengthening.<span v-if="isDoomed">
        In Pelle, Galaxy Groups count as their square root
        (effective {{ formatFloat(effectiveGalaxyGroups, 2) }}) for all of these effects.</span>
      (Galaxy Groups reset on Reality until you obtain the "Perks of living"
      Achievement, on entering Pelle, and on a Metaverse reset.)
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
