<script>
import PrimaryButton from "@/components/PrimaryButton";

export default {
  name: "ClassicAntimatterDimensionsTabHeader",
  components: {
    PrimaryButton
  },
  data() {
    return {
      isSacrificeUnlocked: false,
      isSacrificeAffordable: false,
      currentSacrifice: new Decimal(0),
      sacrificeBoost: new Decimal(0),
      disabledCondition: "",
      isMaxAllToggleOn: false,
      isMaxAllToggleMode: true,
    };
  },
  computed: {
    sacrificeTooltip() {
      return `Boosts 8th Antimatter Dimension by ${formatX(this.sacrificeBoost, 2, 2)}`;
    },
  },
  methods: {
    update() {
      this.isMaxAllToggleOn = player.maxAllToggles.antimatter;
      this.isMaxAllToggleMode = player.options.maxAllToggle;
      const isSacrificeUnlocked = Sacrifice.isVisible;
      this.isSacrificeUnlocked = isSacrificeUnlocked;
      if (!isSacrificeUnlocked) return;
      this.isSacrificeAffordable = Sacrifice.canSacrifice;
      this.currentSacrifice.copyFrom(Sacrifice.totalBoost);
      this.sacrificeBoost.copyFrom(Sacrifice.nextBoost);
      this.disabledCondition = Sacrifice.disabledCondition;
    },
    sacrifice() {
      sacrificeBtnClick();
    },
    maxAll() {
      if (!player.options.maxAllToggle) {
        maxAll();
        return;
      }
      player.maxAllToggles.antimatter = !player.maxAllToggles.antimatter;
      this.isMaxAllToggleOn = player.maxAllToggles.antimatter;
    }
  }
};
</script>

<template>
  <div class="l-antimatter-dim-tab__header">
    <PrimaryButton
      v-show="isSacrificeUnlocked"
      v-tooltip="sacrificeTooltip"
      :enabled="isSacrificeAffordable"
      class="o-primary-btn--sacrifice"
      @click="sacrifice"
    >
      <span v-if="isSacrificeAffordable">
        Dimensional Sacrifice ({{ formatX(sacrificeBoost, 2, 2) }})
      </span>
      <span v-else>
        Dimensional Sacrifice Disabled ({{ disabledCondition }})
      </span>
    </PrimaryButton>
    <PrimaryButton
      class="o-primary-btn--buy-max o-max-all-toggle"
      :class="{ 'o-max-all-toggle--active': isMaxAllToggleMode && isMaxAllToggleOn }"
      @click="maxAll"
    >
      Max all (M){{ isMaxAllToggleMode ? `: ${isMaxAllToggleOn ? "ON" : "OFF"}` : "" }}
    </PrimaryButton>
  </div>
</template>

<style scoped>
.o-max-all-toggle {
  min-width: 16rem;
  white-space: nowrap;
}

.o-max-all-toggle--active {
  color: #000;
  background: var(--color-good, #3c3);
  border-color: var(--color-good, #3c3);
}
</style>
