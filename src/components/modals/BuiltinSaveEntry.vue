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
    <h3>{{ builtinSave.name }}</h3>
    <span>{{ builtinSave.description }}</span>
    <PrimaryButton
      class="o-primary-btn--width-medium"
      @click="load"
    >
      Load
    </PrimaryButton>
  </div>
</template>
