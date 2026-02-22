
### 子组件 - 插槽组件
```vue
<script setup lang="ts">
defineProps<{
  name: string;
  formData: Record<string, any>;
  item: any;
}>();
</script>

<template>
  <slot :name="name" :formData="formData" :item="item">
    <div class="slot-fallback">
      {{ JSON.stringify(item) }}
    </div>
  </slot>
</template>

<style scoped></style>
```

### 子组件 - 级联框组件
```vue
<script setup lang="ts">
import { onMounted, computed, type PropType } from "vue";
import type { FormItemConfigType } from "@/components/MySelectForm/type";
defineOptions({
  name: "MyCascader"
});

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as PropType<FormItemConfigType>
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

const getDisabled = (disabled, conf) => {
  return typeof disabled === "function" ? disabled(conf) : disabled;
};

const getShowAllLevels = computed(() => {
  return conf["show-all-levels"] ?? false;
});

const getStyle = computed(() => {
  const style = conf?.attr?.style || conf?.style || {};
  return Object.assign({}, {}, style);
});

const handleCascaderFilter = (node, keyword) => {
  if (
    !!~node.text.indexOf(keyword) ||
    !!~node.text.toUpperCase().indexOf(keyword.toUpperCase())
  ) {
    // 搜索忽略大小写
    return true;
  }
};
onMounted(() => {});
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

<style lang="scss" scoped>
:deep(.el-tag.el-tag--info) {
  max-width: 120px;
  text-overflow: ellipsis;
  overflow: hidden;
}
// .my-cascader :deep(.el-cascader__tags) {
//   flex-wrap: nowrap;
//   margin-left: 10px;
//   .el-tag.el-tag--info {
//     max-width: 100px;
//   }
//   & span:nth-of-type(2) {
//     min-width: 35px !important;
//   }
//   .el-cascader__search-input {
//     min-width: 20px;
//     margin-left: 5px;
//   }
// }
</style>

<style lang="scss">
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
        // min-width: 20px !important;
        // max-width: 40px !important;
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
```

### 子组件 - 日期时间选择器组件
```vue
<script setup lang="ts">
import { onMounted, computed, type PropType } from "vue";
import type { FormItemConfigType } from "@/components/MySelectForm/type";

defineOptions({
  name: "MyDatePicker"
});

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as PropType<FormItemConfigType>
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

const getDisabled = (disabled, conf) => {
  return typeof disabled === "function" ? disabled(conf) : disabled;
};

const getStyle = computed(() => {
  const style = conf?.attr?.style || conf?.style || {};
  console.log("🚀 ~ getStyle ~ getStyle:", style);
  return Object.assign({}, {}, style);
});

const date = new Date();
const getDefaultTime = (type, defaultTime) => {
  if (defaultTime) return defaultTime;
  else if (type === "datetimerange")
    return [
      new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0),
      new Date(date.getFullYear(), date.getMonth(), 1, 23, 59, 59)
    ];
  else if (type === "datetime")
    return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0);
};

// const value1 = ref([]);
onMounted(() => {});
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
    :default-time="getDefaultTime(conf.tType, conf['default-time'])"
    :disabled="getDisabled(conf['disabled'], conf)"
    :picker-options="conf['pickerOptions']"
    :style="getStyle"
    v-bind="conf.attr"
    @change="conf.change && conf.change($event)"
  />
</template>

<style lang="scss" scoped>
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
```

### 子组件 - 输入框
```vue
<!--
 * @Author: mach mach@300624.cn
 * @Date: 2025-05-14 15:47:27
 * @LastEditors: mach mach@300624.cn
 * @LastEditTime: 2025-07-25 14:28:14
 * @FilePath: \contento_front_web\src\components\MyFormItem\MySelect\src\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script setup lang="ts">
import { onMounted, computed, type PropType } from "vue";
import type { FormItemConfigType } from "@/components/MySelectForm/type";

defineOptions({
  name: "MyInput"
});

const props = defineProps({
  formData: {
    type: Object as PropType<Object>
  },
  conf: {
    type: Object as PropType<FormItemConfigType>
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

const getDisabled = (disabled, conf) => {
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

onMounted(() => {});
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

<style lang="scss" scoped></style>
```

### 子组件 - 数字输入框
```
<!--
 * @Author: mach mach@300624.cn
 * @Date: 2025-05-14 15:47:27
 * @LastEditors: mach mach@300624.cn
 * @LastEditTime: 2025-05-21 20:27:05
 * @FilePath: \contento_front_web\src\components\MyFormItem\MySelect\src\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script setup lang="ts">
import { onMounted, computed, type PropType } from "vue";
import type { FormItemConfigType } from "@/components/MySelectForm/type";

defineOptions({
  name: "MyInputNumber"
});

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as PropType<FormItemConfigType>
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
onMounted(() => {});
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

<style lang="scss" scoped>
// :deep(.el-input-number) {
//   // width: 202px !important;
// }
</style>
```

### 子组件 - 前缀下拉输入框
```vue
<script setup lang="ts">
import { onMounted, computed, type PropType } from "vue";
import type { FormItemConfigType } from "@/components/MySelectForm/type";
defineOptions({
  name: "MyPreInput"
});

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as PropType<FormItemConfigType>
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
  get: () => props.formData[conf.preProp],
  set: val =>
    emit("update:formData", { ...props.formData, [conf.preProp]: val })
});

// const getPlaceholder = computed(() => {
//   return (
//     props.conf["prePlaceholder"] ||
//     `请选择${props.conf.title ? props.conf.title : ""}`
//   );
// });

const getClearable = computed(() => {
  return props.conf["clearable"] ?? true;
});

const getDisabled = computed(() => {
  return props.conf["disabled"] ?? false;
});
const getOptionKey = (opt, index) => {
  return opt[conf.key] || opt.key || opt.value || opt.label || index;
};

const getOptLabel = opt => {
  return opt[conf.label] || opt.label;
};

const getOptValue = opt => {
  return opt[conf.value] || opt.value;
};

const getOptDisabled = opt => {
  return opt.disabled ?? false;
};

const getPreInputPlaceholder = (preProp, prePropVal, placeholder) => {
  if (options && options[preProp]) {
    const str =
      options[preProp].find(item => item.value === prePropVal)?.label || "";
    return `${placeholder || `请输入${str}` || ""}`;
  }
  return "请输入";
};
onMounted(() => {});
</script>

<template>
  <el-input
    v-model="compFieldVal"
    :placeholder="
      getPreInputPlaceholder(conf.preProp, compPreFieldVal, conf.placeholder)
    "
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
          v-for="(opt, index) in options && options[conf.preProp]"
          :key="getOptionKey(opt, index)"
          :label="getOptLabel(opt)"
          :value="getOptValue(opt)"
          :disabled="getOptDisabled(opt)"
        />
      </el-select>
    </template>
  </el-input>
</template>

<style lang="scss" scoped>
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
```

### 子组件 - 下拉框
```vue
<!--
 * @Author: mach mach@300624.cn
 * @Date: 2025-05-14 15:47:27
 * @LastEditors: mach mach@300624.cn
 * @LastEditTime: 2025-07-24 10:45:03
 * @FilePath: \contento_front_web\src\components\MyFormItem\MySelect\src\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script setup lang="ts">
import { onMounted, computed, type PropType } from "vue";
import type { FormItemConfigType } from "@/components/MySelectForm/type";

defineOptions({
  name: "MySelect"
});

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as PropType<FormItemConfigType>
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

const getOptionKey = (opt, index) => {
  return opt.key || opt.value || opt.label || index;
};

const getOptLabel = opt => {
  return opt[conf.label] || opt.label;
};

const getOptValue = opt => {
  return opt[conf.value] || opt.value;
};

const getOptDisabled = opt => {
  return opt.disabled ?? false;
};

const getStyle = computed(() => {
  const style = conf?.attr?.style || conf?.style || {};
  return Object.assign({}, { width: "202px" }, style);
});

onMounted(() => {});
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

<style lang="scss" scoped>
// .my-cascader {
//   width: 202px;
//   .el-cascader__tags {
//     flex-wrap: nowrap;
//     margin-left: 10px;
//     gap: 0px;
//     .el-tag.el-tag--info {
//       max-width: 90px;
//     }
//     .el-tag .el-tag__close {
//       margin-left: 0;
//     }
//     & > span:nth-of-type(2) {
//       margin-left: 6px;
//       span {
//         // min-width: 20px !important;
//         // max-width: 40px !important;
//         overflow: visible;
//       }
//     }
//     .el-cascader__search-input {
//       min-width: 20px;
//       margin-left: 5px;
//     }
//   }
// }
</style>
```