<script>
export default {
  name: "MetaverseGridTab",
  data() {
    return {
      grid: 0,
      totalGrid: 0,
      branches: [],
      page: 0,
      branchesPerPage: 1,
    };
  },
  computed: {
    totalPages() {
      return Math.max(1, Math.ceil(this.branches.length / this.branchesPerPage));
    },
    visibleBranches() {
      const start = this.page * this.branchesPerPage;
      return this.branches.slice(start, start + this.branchesPerPage);
    },
  },
  methods: {
    update() {
      this.grid = Metaverse.grid;
      this.totalGrid = Metaverse.totalGrid;
      this.branches = Metaverse.branches.map(branch => {
        const nodes = Metaverse.treeNodes
          .filter(node => node.branch === branch.key)
          .map(node => ({
            ...node,
            // Antimatter III shows its current strength.
            description: node.id === "antimatterInfinity-antimatter3"
              ? `${node.description} (currently ` +
                `${formatX(DimBoost.power.pow(DimBoost.purchasedBoosts * 0.05).clampMin(1), 2, 2)})`
              : node.description,
            purchased: Metaverse.isNodePurchased(node.id),
            canPurchase: Metaverse.canPurchaseNode(node.id),
          }));
        return {
          key: branch.key,
          name: branch.name,
          purchased: nodes.countWhere(node => node.purchased),
          root: nodes.find(node => node.lane === 0) ?? null,
          lanes: [1, 2, 3].map(lane =>
            nodes.filter(node => node.lane === lane)
              .sort((a, b) => a.position - b.position)),
        };
      });
    },
    changePage(delta) {
      this.page = Math.min(this.totalPages - 1, Math.max(0, this.page + delta));
    },
    goToPage(index) {
      this.page = Math.min(this.totalPages - 1, Math.max(0, index));
    },
    purchaseNode(id) {
      Metaverse.purchaseNode(id);
      this.update();
    },
    nodeClass(node) {
      return {
        "c-metaverse-node": true,
        "c-metaverse-node--purchased": node.purchased,
        "c-metaverse-node--available": node.canPurchase,
      };
    },
  },
};
</script>

<template>
  <div class="l-metaverse-tab">
    <h2>Grid Upgrades</h2>
    <div>
      You have {{ formatInt(grid) }} Grid ({{ formatInt(totalGrid) }} total earned).
    </div>
    <div>
      The permanent tree below is bought with Grid and cannot be respecced.
    </div>
    <div class="l-metaverse-page-selectors">
      <button
        v-for="(branch, index) in branches"
        :key="branch.key"
        class="c-metaverse-page-button"
        :class="{ 'c-metaverse-page-button--active': page === index }"
        @click="goToPage(index)"
      >
        {{ branch.name }}
      </button>
    </div>
    <div class="l-metaverse-pagination">
      <button
        class="c-metaverse-page-button"
        :disabled="page === 0"
        @click="changePage(-1)"
      >
        ◀ Previous
      </button>
      <span>Page {{ formatInt(page + 1) }} / {{ formatInt(totalPages) }}</span>
      <button
        class="c-metaverse-page-button"
        :disabled="page >= totalPages - 1"
        @click="changePage(1)"
      >
        Next ▶
      </button>
    </div>
    <div class="l-metaverse-branches">
      <div
        v-for="branch in visibleBranches"
        :key="branch.key"
        class="c-metaverse-branch"
      >
        <h3>{{ branch.name }}</h3>
        <div>{{ formatInt(branch.purchased) }} nodes purchased</div>
        <template v-if="branch.root">
          <button
            :class="nodeClass(branch.root)"
            :disabled="!branch.root.canPurchase"
            @click="purchaseNode(branch.root.id)"
          >
            <span class="c-metaverse-node__name">{{ branch.root.name }}</span>
            <span class="c-metaverse-node__cost">
              {{ branch.root.purchased ? "Purchased" : `${formatInt(branch.root.cost)} Grid` }}
            </span>
            <span class="c-metaverse-node__description">{{ branch.root.description }}</span>
          </button>
          <div class="l-metaverse-lanes">
            <div
              v-for="(lane, laneIndex) in branch.lanes"
              :key="laneIndex"
              class="l-metaverse-lane"
            >
              <button
                v-for="node in lane"
                :key="node.id"
                :class="nodeClass(node)"
                :disabled="!node.canPurchase"
                @click="purchaseNode(node.id)"
              >
                <span class="c-metaverse-node__name">{{ node.name }}</span>
                <span class="c-metaverse-node__cost">
                  {{ node.purchased ? "Purchased" : `${formatInt(node.cost)} Grid` }}
                </span>
                <span class="c-metaverse-node__description">{{ node.description }}</span>
              </button>
            </div>
          </div>
        </template>
        <div v-else>
          No nodes yet.
        </div>
      </div>
    </div>
    <div class="l-metaverse-pagination">
      <button
        class="c-metaverse-page-button"
        :disabled="page === 0"
        @click="changePage(-1)"
      >
        ◀ Previous
      </button>
      <span>Page {{ formatInt(page + 1) }} / {{ formatInt(totalPages) }}</span>
      <button
        class="c-metaverse-page-button"
        :disabled="page >= totalPages - 1"
        @click="changePage(1)"
      >
        Next ▶
      </button>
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

.l-metaverse-pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;
}

.l-metaverse-page-selectors {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1rem;
}

.c-metaverse-page-button--active {
  background: var(--color-metaverse--base);
  color: var(--color-metaverse--light);
}

.c-metaverse-page-button {
  padding: 0.4rem 1rem;
  font-family: Typewriter;
  background: var(--color-metaverse--panel);
  color: var(--color-metaverse--accent);
  border: 0.1rem solid var(--color-metaverse--accent);
  border-radius: var(--var-border-radius, 0.5rem);
  cursor: pointer;
}

.c-metaverse-page-button:disabled {
  cursor: not-allowed;
  opacity: 0.4;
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

.l-metaverse-lanes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.l-metaverse-lane {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.c-metaverse-node {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
  padding: 0.5rem;
  font-family: Typewriter;
  text-align: center;
  background: var(--color-metaverse--dark);
  color: var(--color-metaverse--light);
  border: 0.1rem solid var(--color-metaverse--base);
  border-radius: var(--var-border-radius, 0.5rem);
  cursor: pointer;
}

.c-metaverse-node:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.c-metaverse-node--available {
  border-color: var(--color-metaverse--accent);
  opacity: 1;
}

.c-metaverse-node--purchased {
  background: var(--color-metaverse--base);
  border-color: var(--color-metaverse--accent);
  opacity: 1;
}

.c-metaverse-node__name {
  color: var(--color-metaverse--accent);
  font-weight: bold;
}

.c-metaverse-node__cost {
  font-size: 0.9em;
}

.c-metaverse-node__description {
  font-size: 0.85em;
}
</style>
