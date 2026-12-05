<script>
export default {
  name: "BoostSpeedButton",
  data() {
    return {
      isBoosted: false,
    };
  },
  computed: {
    buttonText() {
      return this.isBoosted
        ? "Game Speed x100: ON (Boosted)"
        : "Game Speed x100: OFF";
    }
  },
  methods: {
    update() {
      this.isBoosted = Boolean(player.boostedSpeed);
    },
    toggleBoost() {
      player.boostedSpeed = !player.boostedSpeed;
      this.isBoosted = player.boostedSpeed;
    }
  }
};
</script>

<template>
  <button
    class="o-boost-button"
    :class="{ 'o-boost-button--active': isBoosted }"
    @click="toggleBoost"
  >
    {{ buttonText }}
  </button>
</template>

<style scoped>
.o-boost-button {
  font-family: Typewriter, serif;
  font-size: 1.1rem;
  font-weight: bold;
  color: var(--color-text);
  background: var(--color-base);
  border: 0.2rem solid var(--color-accent);
  border-radius: 0.5rem;
  padding: 0.3rem 1rem;
  margin: 0.3rem;
  cursor: pointer;
}

.o-boost-button--active {
  color: #000;
  background: var(--color-good, #3c3);
  border-color: var(--color-good, #3c3);
}
</style>
