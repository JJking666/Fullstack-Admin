<script setup lang="ts">
import { computed } from "vue";
import type { FormItemConfigType } from "../type";

defineOptions({
  name: "MyDatePicker"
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

const getClearable = computed(() => {
  return conf.clearable || true;
});

const getPlaceholder = computed(() => {
  return conf["placeholder"] || `请选择${label}`;
});

const getType = computed(() => {
  return conf.tType || "datetimerange";
});

const getRangeSeparator = computed(() => {
  return conf.rangeSeparator || "至";
});

const getStartPlaceholder = computed(() => {
  return `${label}开始日期`;
});

const getEndPlaceholder = computed(() => {
  return `${label}结束日期`;
});

const getValueFormat = computed(() => {
  return conf.valueFormat || conf.format || "YYYY-MM-DD HH:mm:ss";
});

const getFormat = computed(() => {
  return conf.format || conf.valueFormat || "YYYY-MM-DD HH:mm:ss";
});

const getDisabled = (disabled: boolean | (() => boolean), conf: FormItemConfigType) => {
  return typeof disabled === "function" ? disabled(conf) : disabled;
};

const getStyle = computed(() => {
  const style = conf?.attr?.style || conf?.style || {};
  return Object.assign({}, {}, style);
});

const date = new Date();
const getDefaultTime = (type: string, defaultTime: any) => {
  if (defaultTime) return defaultTime;
  else if (type === "datetimerange")
    return [
      new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0),
      new Date(date.getFullYear(), date.getMonth(), 1, 23, 59, 59)
    ];
  else if (type === "datetime")
    return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0);
};
</script>

<template>
  <el-date-picker
    v-model="compFieldVal"
    :placeholder="getPlaceholder"
    :type="getType"
    :range-separator="getRangeSeparator"
    :start-placeholder="getStartPlaceholder"
    :end-placeholder="getEndPlaceholder"
    :value-format="getValueFormat"
    :format="getFormat"
    :clearable="getClearable"
    :default-time="getDefaultTime(conf.tType, conf['default-time']!)"
    :disabled="getDisabled(conf['disabled'], conf)"
    :picker-options="conf['pickerOptions']"
    :style="getStyle"
    v-bind="conf.attr"
    @change="conf.change && conf.change($event)"
  />
</template>

<style scoped>
:deep(.el-date-editor.el-input) {
  .el-input__inner {
    width: 202px;
  }
  .el-input__suffix {
    right: 22px;
  }
}

:deep(.el-dropdown-menu__item) {
  text-align: center;
}
</style>