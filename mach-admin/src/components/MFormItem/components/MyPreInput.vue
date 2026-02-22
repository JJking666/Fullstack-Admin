<script setup lang="ts">
import { computed } from "vue";
import type { FormItemConfigType } from "../type";

defineOptions({
  name: "MyPreInput"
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

const { conf, options } = props;

const emit = defineEmits<{
  (e: "update:formData", value: Record<string, any>): void;
}>();

// 创建计算属性
const compFieldVal = computed({
  get: () => props.formData[conf.prop],
  set: val => emit("update:formData", { ...props.formData, [conf.prop]: val })
});

const compPreFieldVal = computed({
  get: () => props.formData[conf.preProp!],
  set: val =>
    emit("update:formData", { ...props.formData, [conf.preProp!]: val })
});

const getClearable = computed(() => {
  return props.conf["clearable"] ?? true;
});

const getDisabled = computed(() => {
  return props.conf["disabled"] ?? false;
});

const getOptionKey = (opt: any, index: number) => {
  return opt[conf.key!] || opt.key || opt.value || opt.label || index;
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

const getPreInputPlaceholder = (preProp: string, prePropVal: any, placeholder: string) => {
  if (options && options[preProp]) {
    const str = options[preProp].find((item: any) => item.value === prePropVal)?.label || "";
    return `${placeholder || `请输入${str}` || ""}`;
  }
  return "请输入";
};
</script>

<template>
  <el-input
    v-model="compFieldVal"
    :placeholder="getPreInputPlaceholder(conf.preProp!, compPreFieldVal, conf.placeholder)"
    :class="[conf.class]"
    :disabled="getDisabled"
    :clearable="getClearable"
    v-bind="conf.attr"
    style="width: 302px"
  >
    <template v-slot:prepend>
      <el-select
        v-model="compPreFieldVal"
        :placeholder="conf.prePlaceholder"
        :class="[
          conf.preClass,
          'preInput-select',
          'pre-select',
          'overflow-visible'
        ]"
      >
        <el-option
          v-for="(opt, index) in options && options[conf.preProp!]"
          :key="getOptionKey(opt, index)"
          :label="getOptLabel(opt)"
          :value="getOptValue(opt)"
          :disabled="getOptDisabled(opt)"
        />
      </el-select>
    </template>
  </el-input>
</template>

<style scoped>
.preInput-select {
  transition: width 1s;
  width: 80px;
}

:deep(.pre-select:hover) {
  width: 150px;
}

:deep(.el-select__placeholder) {
  overflow: visible;
}
</style>