<script>
import BuiltinSaveEntry from "@/components/modals/BuiltinSaveEntry";
import ModalWrapperOptions from "@/components/modals/options/ModalWrapperOptions";

import { BuiltinSaves } from "@/core/builtin-saves";

export default {
  name: "BuiltinSavesModal",
  components: {
    ModalWrapperOptions,
    BuiltinSaveEntry
  },
  computed: {
    builtinSaves() {
      return BuiltinSaves;
    }
  }
};
</script>

<template>
  <ModalWrapperOptions>
    <template #header>
      Built-in Saves
    </template>
    <BuiltinSaveEntry
      v-for="builtinSave in builtinSaves"
      :key="builtinSave.id"
      :builtin-save="builtinSave"
      class="c-entry-border"
    />
  </ModalWrapperOptions>
</template>

<style scoped>
.c-entry-border {
  border-bottom: 0.1rem solid var(--color-text);
  width: 28rem;
  padding-bottom: 1rem;
}

.c-entry-border:last-child {
  border-bottom: none;
  padding-bottom: 0;
}
</style>
