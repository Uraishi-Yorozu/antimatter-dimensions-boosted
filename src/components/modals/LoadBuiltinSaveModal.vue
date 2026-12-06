<script>
import ModalWrapperChoice from "@/components/modals/ModalWrapperChoice";

import { findBuiltinSave, loadBuiltinSave } from "@/core/builtin-saves";

export default {
  name: "LoadBuiltinSaveModal",
  components: {
    ModalWrapperChoice
  },
  props: {
    saveId: {
      type: String,
      required: true
    }
  },
  computed: {
    builtinSave() {
      return findBuiltinSave(this.saveId);
    }
  },
  methods: {
    load() {
      loadBuiltinSave(this.saveId);
    }
  }
};
</script>

<template>
  <ModalWrapperChoice @confirm="load">
    <template #header>
      Load Built-in Save
    </template>
    <div class="c-modal-message__text">
      You are about to load the built-in save
      <b>"{{ builtinSave ? builtinSave.name : saveId }}"</b>.
      <br>
      This will overwrite the progress in your current save slot. This cannot be undone, so you may want to
      export your current save first.
    </div>
    <template #confirm-text>
      Load
    </template>
  </ModalWrapperChoice>
</template>
