<script setup lang="ts">
import MySelect from './components/MySelect.vue';
import MyInput from './components/MyInput.vue';
import MyPreInput from './components/MyPreInput.vue';
import MyCascader from './components/MyCascader.vue';
import MyDatePicker from './components/MyDatePicker.vue';
import MyInputNumber from './components/MyInputNumber.vue';
import SlotComponent from './components/SlotComponent.vue';
import type { FormItemConfigType } from './type';

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as () => FormItemConfigType
  },
  options: {
    type: Object
  }
});

const emit = defineEmits<{
  (e: "update:formData", value: Record<string, any>): void;
}>();

const CONFTYPE = {
  SELECT: "select",
  INPUT: "input",
  PREINPUT: "preInput",
  CASCADER: "cascader",
  TIME: "time",
  INPUTNUM: "inputNum",
  SLOT: "slot"
};
</script>

<template>
  <div class="my-form-item">
    <template v-if="conf.type === CONFTYPE.SELECT">
      <MySelect
        :formData="formData"
        :conf="conf"
        :options="options"
        @update:formData="emit('update:formData', $event)"
      />
    </template>
    <template v-else-if="conf.type === CONFTYPE.INPUT">
      <MyInput
        :formData="formData"
        :conf="conf"
        @update:formData="emit('update:formData', $event)"
      />
    </template>
    <template v-else-if="conf.type === CONFTYPE.PREINPUT">
      <MyPreInput
        :formData="formData"
        :conf="conf"
        :options="options"
        @update:formData="emit('update:formData', $event)"
      />
    </template>
    <template v-else-if="conf.type === CONFTYPE.CASCADER">
      <MyCascader
        :formData="formData"
        :conf="conf"
        :options="options"
        @update:formData="emit('update:formData', $event)"
      />
    </template>
    <template v-else-if="conf.type === CONFTYPE.TIME">
      <MyDatePicker
        :formData="formData"
        :conf="conf"
        @update:formData="emit('update:formData', $event)"
      />
    </template>
    <template v-else-if="conf.type === CONFTYPE.INPUTNUM">
      <MyInputNumber
        :formData="formData"
        :conf="conf"
        @update:formData="emit('update:formData', $event)"
      />
    </template>
    <template v-else-if="conf.type === CONFTYPE.SLOT">
      <SlotComponent
        :name="conf.prop"
        :formData="formData"
        :item="conf"
      />
    </template>
  </div>
</template>

<style scoped>
</style>