<script>
import PrimaryButton from "@/components/PrimaryButton";

export default {
  name: "SpectateGame",
  components: { PrimaryButton },
  data() {
    return {
      showSpectate: Boolean,
      // "Antimatter Dimensions boosted" mod: credits skip button, only shown
      // from the second run onwards (see update()).
      showSkipCredits: false
    };
  },
  methods: {
    update() {
      this.showSpectate = GameEnd.endState > END_STATE_MARKERS.SPECTATE_GAME;
      this.endState = GameEnd.endState;
      // "Antimatter Dimensions boosted" mod: the ending credits can be
      // skipped only on runs after the first Metaverse entry
      // (Metaverse.count >= 1), so the first ending always plays in full.
      // The button is shown while the credits are rolling and before the
      // Metaverse (New Game) button appears.
      this.showSkipCredits = Metaverse.count >= 1 &&
        GameEnd.endState > END_STATE_MARKERS.CREDITS_START &&
        GameEnd.endState <= END_STATE_MARKERS.SHOW_NEW_GAME;
    },
    swap() {
      GameEnd.creditsClosed = !GameEnd.creditsClosed;
      if (!GameEnd.creditsEverClosed) GameEnd.creditsEverClosed = true;
    },
    // "Antimatter Dimensions boosted" mod: jump the ending progression
    // straight to the end of the credits, which reveals the Metaverse
    // button and the spectate toggle. The additionalEnd setter only takes
    // effect while player.isGameEnd, which is true throughout the ending.
    // CreditsContainer stops the credits music once the end state reaches
    // CREDITS_END.
    skipCredits() {
      if (Metaverse.count < 1) return;
      GameEnd.additionalEnd += END_STATE_MARKERS.CREDITS_END - GameEnd.endState;
      this.showSkipCredits = false;
    }
  }
};
</script>

<template>
  <div>
    <div
      v-if="showSpectate"
      :key="endState"
    >
      <PrimaryButton
        class="c-swap-button o-primary-btn--modal-close c-modal__close-btn tutorial--glow"
        @click="swap"
      >
        <i class="fas fa-sync" />
      </PrimaryButton>
    </div>
    <!-- "Antimatter Dimensions boosted" mod: credits skip, second run onwards only -->
    <button
      v-if="showSkipCredits"
      class="c-skip-credits-button"
      @click="skipCredits"
    >
      Skip Credits
    </button>
  </div>
</template>

<style scoped>
.c-swap-button {
  position: fixed;
  top: 1rem;
  right: 4.5rem;
  z-index: 10;
  font-size: 2rem;
  opacity: 0.8;
  pointer-events: auto;
  cursor: pointer;
}

/* "Antimatter Dimensions boosted" mod: Metaverse ruby & gold skip button */
.c-skip-credits-button {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 10;
  font-family: Typewriter, serif;
  font-size: 1.4rem;
  font-weight: bold;
  background: var(--color-metaverse--base, #e0115f);
  color: var(--color-metaverse--light, #fff1f2);
  border: 0.2rem solid var(--color-metaverse--accent, #f5c542);
  border-radius: var(--var-border-radius, 0.5rem);
  padding: 0.5rem 1.2rem;
  opacity: 0.9;
  pointer-events: auto;
  cursor: pointer;
}
</style>