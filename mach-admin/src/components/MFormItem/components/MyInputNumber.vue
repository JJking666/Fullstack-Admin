<script setup lang="ts">
import { computed } from "vue";
import type { FormItemConfigType } from "../type";

defineOptions({
  name: "MyInputNumber"
});

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as () => FormItemConfigType
  }
});

const conf = props.conf;

const label = conf.title || conf.label;
const emit = defineEmits<{
  (e: "update:formData", value: Record<string, any>): void;
}>();

// 创建计算属性
const compFieldVal = computed({
  get: () => props.formData[conf.prop],
  set: val => emit("update:formData", { ...props.formData, [conf.prop]: val })
});

const getPlaceholder = computed(() => {
  return conf["placeholder"] || `请输入${label ? label : ""}`;
});

const getClearable = computed(() => {
  return conf["clearable"] ?? true;
});

const getDisabled = computed(() => {
  return conf["disabled"] ?? false;
});
</script>

<template>
  <el-input-number
    v-model="compFieldVal"
    :placeholder="getPlaceholder"
    :clearable="getClearable"
    :disabled="getDisabled"
    :min="conf.min"
    :max="conf.max"
    controls-position="right"
    style="width: 202px"
    v-bind="conf.attr"
  />
</template>

<style scoped>
</style>