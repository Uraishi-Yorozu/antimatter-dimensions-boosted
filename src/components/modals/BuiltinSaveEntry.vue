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
        class="o-primary-btn--width-medium c-builtin-save-entry__import-btn"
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
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
}

.c-builtin-save-entry__name {
  margin: 0;
  text-align: left;
  white-space: nowrap;
}

.c-builtin-save-entry__import-btn {
  flex-shrink: 0;
  white-space: nowrap;
}
</style>
