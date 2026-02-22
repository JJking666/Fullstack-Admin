<script setup lang="ts">
import { computed } from "vue";
import type { FormItemConfigType } from "../type";

defineOptions({
  name: "MyCascader"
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
  return conf["placeholder"] || `请选择${label ? label : ""}`;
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

const getEmitPath = computed(() => {
  return conf["emitPath"] ?? false;
});

const getExpandTrigger = computed(() => {
  return conf["expandTrigger"] ?? "hover";
});

const getCheckStrictly = computed(() => {
  return conf["checkStrictly"] ?? false;
});

const getFilterable = computed(() => {
  return conf["filterable"] ?? true;
});

const getDisabled = (disabled: boolean | (() => boolean), conf: FormItemConfigType) => {
  return typeof disabled === "function" ? disabled(conf) : disabled;
};

const getShowAllLevels = computed(() => {
  return conf["show-all-levels"] ?? false;
});

const getStyle = computed(() => {
  const style = conf?.attr?.style || conf?.style || {};
  return Object.assign({}, {}, style);
});

const handleCascaderFilter = (node: any, keyword: string) => {
  if (
    !!~node.text.indexOf(keyword) ||
    !!~node.text.toUpperCase().indexOf(keyword.toUpperCase())
  ) {
    // 搜索忽略大小写
    return true;
  }
};
</script>

<template>
  <el-cascader
    v-model="compFieldVal"
    class="my-cascader"
    :placeholder="getPlaceholder"
    :options="options && options[conf.prop]"
    :collapse-tags="getCollapseTags"
    :show-all-levels="getShowAllLevels"
    :disabled="getDisabled(conf['disabled'], conf)"
    :props="{
      multiple: getMultiple,
      emitPath: getEmitPath,
      expandTrigger: getExpandTrigger,
      checkStrictly: getCheckStrictly
    }"
    v-bind="conf.attr"
    :filterable="getFilterable"
    :clearable="getClearable"
    :filter-method="handleCascaderFilter"
    :style="getStyle"
    @change="conf.change && conf.change($event)"
    @clear="conf.clear && conf.clear($event)"
    @visible-change="conf['visible-change'] && conf['visible-change']($event)"
  />
</template>

<style scoped>
:deep(.el-tag.el-tag--info) {
  max-width: 120px;
  text-overflow: ellipsis;
  overflow: hidden;
}
</style>

<style scoped>
.my-cascader {
  width: 202px;
  .el-cascader__tags {
    flex-wrap: nowrap;
    margin-left: 10px;
    gap: 0px;
    .el-tag.el-tag--info {
      max-width: 90px;
    }
    .el-tag .el-tag__close {
      margin-left: 0;
    }
    & > span:nth-of-type(2) {
      margin-left: 6px;
      span {
        overflow: visible;
      }
    }
    .el-cascader__search-input {
      min-width: 20px;
      margin-left: 5px;
    }
  }
}
</style>