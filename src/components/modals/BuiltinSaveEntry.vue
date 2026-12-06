<script>
import PrimaryButton from "@/components/PrimaryButton";

export default {
  name: "BuiltinSaveEntry",
  components: {
    PrimaryButton
  },
  props: {
    builtinSave: {
      type: Object,
      required: true
    }
  },
  methods: {
    load() {
      Modal.loadBuiltinSave.show(this.builtinSave.id);
    }
  }
};
</script>

<template>
  <div class="l-modal-options__save-record">
    <div class="c-builtin-save-entry__row">
      <h3 class="c-builtin-save-entry__name">
        {{ builtinSave.name }}
      </h3>
      <PrimaryButton
        class="o-primary-btn--width-medium"
        @click="load"
      >
        Import
      </PrimaryButton>
    </div>
  </div>
</template>

<style scoped>
.c-builtin-save-entry__row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.c-builtin-save-entry__name {
  margin: 0;
}
</style>
