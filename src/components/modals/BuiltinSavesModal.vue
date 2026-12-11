<script>
import BuiltinSaveEntry from "@/components/modals/BuiltinSaveEntry";
import ModalWrapperOptions from "@/components/modals/options/ModalWrapperOptions";
import PrimaryButton from "@/components/PrimaryButton";

import { BuiltinSavePages } from "@/core/builtin-saves";

export default {
  name: "BuiltinSavesModal",
  components: {
    ModalWrapperOptions,
    BuiltinSaveEntry,
    PrimaryButton
  },
  data() {
    return {
      // The modal component remounts each time it is opened, so this starts back at the first page.
      currentPage: 0
    };
  },
  computed: {
    pages() {
      return BuiltinSavePages;
    },
    pageCount() {
      return this.pages.length;
    },
    currentEntries() {
      return this.pages[this.currentPage];
    },
    hasPrevPage() {
      return this.currentPage > 0;
    },
    hasNextPage() {
      return this.currentPage < this.pageCount - 1;
    }
  },
  methods: {
    prevPage() {
      if (this.hasPrevPage) this.currentPage--;
    },
    nextPage() {
      if (this.hasNextPage) this.currentPage++;
    }
  }
};
</script>

<template>
  <ModalWrapperOptions class="c-modal-options__builtin-saves">
    <template #header>
      Built-in Saves
    </template>
    <BuiltinSaveEntry
      v-for="(builtinSave, index) in currentEntries"
      :key="builtinSave.id"
      :builtin-save="builtinSave"
      class="c-entry-border"
      :class="{ 'c-entry-border--last': index === currentEntries.length - 1 }"
    />
    <div
      v-if="pageCount > 1"
      class="c-builtin-saves-pager"
    >
      <PrimaryButton
        class="o-primary-btn--width-medium"
        :enabled="hasPrevPage"
        @click="prevPage"
      >
        ← Prev
      </PrimaryButton>
      <span class="c-builtin-saves-pager__indicator">
        {{ currentPage + 1 }} / {{ pageCount }}
      </span>
      <PrimaryButton
        class="o-primary-btn--width-medium"
        :enabled="hasNextPage"
        @click="nextPage"
      >
        Next →
      </PrimaryButton>
    </div>
  </ModalWrapperOptions>
</template>

<style scoped>
/* Wide enough to hold the 45rem entries below (same horizontal length as the "Input your save"
   text box, .c-modal-import__input) with the same 1rem of slack per side as the default options
   modal (30rem container / 28rem entries). */
.c-modal-options__builtin-saves {
  width: 47rem;
}

.c-entry-border {
  border-bottom: 0.1rem solid var(--color-text);
  width: 45rem;
  padding-bottom: 1rem;
}

/* The last entry of the rendered page has no separator below it (the pager row follows the
   entries, so :last-child no longer selects it). */
.c-entry-border--last {
  border-bottom: none;
  padding-bottom: 0;
}

.c-builtin-saves-pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  width: 45rem;
  margin-top: 1rem;
}

.c-builtin-saves-pager__indicator {
  min-width: 5rem;
  text-align: center;
}
</style>
