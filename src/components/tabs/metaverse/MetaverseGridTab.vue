<script>
export default {
  name: "MetaverseGridTab",
  data() {
    return {
      grid: 0,
      totalGrid: 0,
      branches: [],
    };
  },
  methods: {
    update() {
      this.grid = Metaverse.grid;
      this.totalGrid = Metaverse.totalGrid;
      this.branches = Metaverse.branches.map(branch => ({
        key: branch.key,
        name: branch.name,
        purchased: Object.keys(player.metaverse.treePurchases)
          .filter(id => id.startsWith(`${branch.key}-`)).length,
      }));
    },
  },
};
</script>

<template>
  <div class="l-metaverse-tab">
    <h2>Grid</h2>
    <div>
      You have {{ formatInt(grid) }} Grid ({{ formatInt(totalGrid) }} total earned).
    </div>
    <div>
      The permanent tree below is bought with Grid and cannot be respecced.
      Its nodes are not implemented yet; this page is the foundation layout.
    </div>
    <div class="l-metaverse-branches">
      <div
        v-for="branch in branches"
        :key="branch.key"
        class="c-metaverse-branch"
      >
        <h3>{{ branch.name }}</h3>
        <div>{{ formatInt(branch.purchased) }} nodes purchased</div>
        <div>No nodes yet.</div>
      </div>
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

.l-metaverse-branches {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.c-metaverse-branch {
  background: var(--color-metaverse--panel);
  border: 0.1rem solid var(--color-metaverse--accent);
  border-radius: var(--var-border-radius, 0.5rem);
  padding: 1rem;
}
</style>
