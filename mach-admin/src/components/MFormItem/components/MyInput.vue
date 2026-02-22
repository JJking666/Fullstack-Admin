<script setup lang="ts">
import { computed } from "vue";
import type { FormItemConfigType } from "../type";

defineOptions({
  name: "MyInput"
});

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as () => FormItemConfigType
  }
});

const _conf = computed(() => {
  const type = props.conf.type;
  const textAreaConf = {
    type: "textarea",
    rows: 4,
    minRows: 6,
    maxRows: 10
  };
  return type === "textarea"
    ? {
        ...textAreaConf,
        ...props.conf
      }
    : props.conf;
});

const label = _conf.value.title || _conf.value.label;
const emit = defineEmits<{
  (e: "update:formData", value: Record<string, any>): void;
}>();

// 创建计算属性
const compFieldVal = computed({
  get: () => {
    return props.formData[_conf.value.prop];
  },
  set: val => {
    emit("update:formData", { ...props.formData, [_conf.value.prop]: val });
  }
});

const getPlaceholder = computed(() => {
  return _conf.value["placeholder"] || `请输入${label ? label : ""}`;
});

const getClearable = computed(() => {
  return _conf.value["clearable"] ?? true;
});

const getDisabled = (disabled: boolean | (() => boolean), conf: FormItemConfigType) => {
  return typeof disabled === "function" ? disabled(conf) : disabled;
};

const getAutoSize = computed(() => {
  return { minRows: _conf.value.minRows, maxRows: _conf.value.maxRows };
});

const getType = computed(() => {
  return _conf.value?.type ?? "text";
});

const getStyle = computed(() => {
  const style = _conf.value?.attr?.style || _conf.value?.style || {};
  return Object.assign({}, { width: "202px" }, style);
});
</script>

<template>
  <el-input
    v-model="compFieldVal"
    :placeholder="getPlaceholder"
    :clearable="getClearable"
    :disabled="getDisabled(_conf['disabled'], _conf)"
    :type="getType"
    :maxlength="_conf?.maxlength"
    show-word-limit
    :autosize="getAutoSize"
    :style="getStyle"
    v-bind="_conf.attr"
    @blur="_conf?.blur && _conf?.blur($event)"
    @change="_conf?.change && _conf?.change($event)"
  />
</template>

<style scoped></style>