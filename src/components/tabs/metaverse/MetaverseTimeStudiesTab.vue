<script>
export default {
  name: "MetaverseTimeStudiesTab",
  data() {
    return {
      allocationCount: 0,
      canRespec: false,
    };
  },
  methods: {
    update() {
      this.allocationCount = player.metaverse.timeStudies.allocation.length;
      this.canRespec = player.metaverse.timeStudies.canRespec;
    },
  },
};
</script>

<template>
  <div class="l-metaverse-tab">
    <h2>Metaverse Time Studies</h2>
    <div>
      This Time Study variant can be reallocated only on a Metaverse reset,
      not on Reality: one Metaverse run is played with one build.
    </div>
    <br>
    <div v-if="canRespec">
      You have just entered the Metaverse, so reallocation is currently available.
    </div>
    <div v-else>
      Reallocation is locked until your next Metaverse reset.
    </div>
    <div>
      Currently allocated studies: {{ formatInt(allocationCount) }}.
      (The studies themselves are not implemented yet; this page is the foundation layout.)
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
