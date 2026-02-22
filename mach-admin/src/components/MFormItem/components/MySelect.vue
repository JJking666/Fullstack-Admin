<script setup lang="ts">
import { computed } from "vue";
import type { FormItemConfigType } from "../type";

defineOptions({
  name: "MySelect"
});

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

const conf = props.conf;

const emit = defineEmits<{
  (e: "update:formData", value: Record<string, any>): void;
}>();

// 创建计算属性
const compFieldVal = computed({
  get: () => props.formData[conf.prop],
  set: val => emit("update:formData", { ...props.formData, [conf.prop]: val })
});

const getPlaceholder = computed(() => {
  return conf["placeholder"] || `请选择${conf.title ? conf.title : ""}`;
});

const getClearable = computed(() => {
  return conf["clearable"] ?? true;
});

const getCollapseTags = computed(() => {
  return conf["collapse-tags"] ?? true;
});

const getMultiple = computed(() => {
  return conf["multiple"] ?? false;
});

const getFilterable = computed(() => {
  return conf["filterable"] ?? true;
});

const getDisabled = computed(() => {
  const disabled = conf["disabled"];
  return typeof disabled === "function" ? disabled(conf) : disabled ?? false;
});

const getFilterMethod = computed(() => {
  return conf["filterMethod"] ?? undefined;
});

const getOptionKey = (opt: any, index: number) => {
  return opt.key || opt.value || opt.label || index;
};

const getOptLabel = (opt: any) => {
  return opt[conf.label!] || opt.label;
};

const getOptValue = (opt: any) => {
  return opt[conf.value!] || opt.value;
};

const getOptDisabled = (opt: any) => {
  return opt.disabled ?? false;
};

const getStyle = computed(() => {
  const style = conf?.attr?.style || conf?.style || {};
  return Object.assign({}, { width: "202px" }, style);
});
</script>

<template>
  <el-select
    v-model="compFieldVal"
    :clearable="getClearable"
    :placeholder="getPlaceholder"
    :collapse-tags="getCollapseTags"
    :multiple="getMultiple"
    :filterable="getFilterable"
    :disabled="getDisabled"
    :filter-method="getFilterMethod"
    :remote="conf['remote']"
    :reserve-keyword="conf['reserve-keyword']"
    :remote-method="conf['remote-method']"
    :style="getStyle"
    v-bind="conf.attr"
    @change="conf.change && conf.change($event)"
  >
    <el-option
      v-for="(opt, index) in (options && options[conf.prop]) || []"
      :key="getOptionKey(opt, index)"
      :label="getOptLabel(opt)"
      :value="getOptValue(opt)"
      :disabled="getOptDisabled(opt)"
    />
  </el-select>
</template>

<style scoped>
</style>