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
  <ModalWrapperOptions class="c-modal-options__builtin-saves">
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

.c-entry-border:last-child {
  border-bottom: none;
  padding-bottom: 0;
}
</style>
