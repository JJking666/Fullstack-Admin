## 核心组件 - 筛选项表单组件
```vue 
<script setup lang="ts">
import { useRoute } from "vue-router";
import emitter from "@/utils/eventBus";
import {
  computed,
  onMounted,
  ref,
  watch,
  nextTick,
  getCurrentInstance
} from "vue";
import type {
  ActionListItemType,
  FormItemConfigType,
  ActionBtnType
} from "../type";
import { cloneDeep } from "@pureadmin/utils";

defineOptions({
  name: "MySelectForm"
});

export type ActionListItemType = {
  /** 必须字段：按钮标题/唯一标识 */
  title: string;
  /** 按钮类型：'slot'表示插槽类型 */
  type?: "primary" | "success" | "warning" | "danger" | "info" | "slot";
  prop?: string;
  /** 禁用状态：支持布尔值或返回布尔值的函数 */
  disabled?: boolean | (() => boolean);
  /** 点击事件处理器（非slot类型时使用） */
  click?: () => void | (() => Function);
};

export interface FormItemConfigType {
  prop: string;
  type:
  | "select"
  | "input"
  | "textarea"
  | "preInput"
  | "cascader"
  | "time"
  | "inputNum"
  | "slot";
  // 通用属性
  title?: string;
  class?: string;
  isShow?: boolean;
  disabled?: boolean;
  placeholder?: string;
  attrs?: Record<string, any>; // 组件原生属性

  // 下拉框类组件
  key?: string; // 选项唯一标识字段
  label?: string; // 选项显示字段
  value?: string; // 选项值字段
  clearable?: boolean;
  multiple?: boolean;
  filterable?: boolean;
  "collapse-tags"?: boolean;
  options?: string; // 关联的选项数据源key

  // 级联选择器
  "show-all-levels"?: boolean;
  checkStrictly?: boolean;
  emitPath?: boolean;
  expandTrigger?: "click" | "hover";

  // 预输入框(preInput)
  preProp?: string; // 前置选择框prop
  prePlaceholder?: string; // 前置选择框placeholder
  preClass?: string; // 前置选择框样式类

  // 时间选择器
  tType?: "date" | "daterange" | "datetime" | "datetimerange" | "months";
  format?: string; // 显示格式
  valueFormat?: string; // 绑定值格式
  "default-time"?: string[]; // 默认时间值
  rangeSeparator?: string; // 时间范围分隔符

  //input
  maxlength?: number;
  minlength?: number;
  showWordLimit?: boolean;

  //texteara
  rows?: number;
  maxRows?: number;
  minRows?: number;

  // 数字输入框
  min?: number;
  max?: number;

  // 默认值相关
  defaultValue?: any; // 当前字段默认值
  preDefaultValue?: any; // 前置字段默认值

  // 事件回调
  blur?: (value: any) => void;
  change?: (value: any) => void; // 值变更事件
  clear?: (value: any) => void; // 清空事件
  "visible-change"?: (visible: boolean) => void; // 下拉框显隐事件
  filterMethod?:
  | ((query: string) => void)
  | ((node: any, keyword: any) => boolean); // 筛选方法

  attr?: object; // el-组件原生属性
}

export type ActionBtnType =
  | ""
  | "default"
  | "success"
  | "text"
  | "warning"
  | "info"
  | "primary"
  | "danger";


const props = defineProps({
  // 用来更新表单数据 会用Object.assgin进行合并
  updateForm: {
    type: Object,
    default: () => ({})
  },
  // 表单配置信息
  formInfo: {
    type: Array<FormItemConfigType>,
    default: () => []
  },
  // 所有下拉框数据源
  allOptions: {
    type: Object,
    default: () => {}
  },
  // 操作按钮列表
  actionBtnList: {
    type: Array<ActionListItemType>,
    default: () => []
  },
  // 是否有操作按钮
  hasActionBtn: {
    type: Boolean,
    default: () => true
  },
  // 是否有表单数据缓存
  hasStorage: {
    type: Boolean,
    default: () => true
  },
  // 缓存key
  storageKey: {
    type: String,
    default: ""
  },
  // 是否显示重置按钮
  showResetBtn: {
    type: Boolean,
    default: () => true
  },
  // 是否显示搜索按钮
  showSearchBtn: {
    type: Boolean,
    default: () => true
  },
  // 是否显示收起展示切换按钮
  showToggleBtn: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits<{
  (e: "getList", value: boolean): void; // 获取列表数据
  (e: "resetForm"): void; // 重置表单数据
  (e: "initGetList", value: object): void; // mounted初始化完数据（用作页面第一次getlist）
  (e: "updateForm", value: object): void; // 更新表单数据进行父->子组件数据同步
}>();

const { formInfo, storageKey, actionBtnList, allOptions, hasStorage } = props;

const route = useRoute();

// 表单数据更新时，同步子->父组件数据
watch(
  () => props.updateForm,
  newVal => {
    // console.log("子组件接收到updateForm变化", newVal);
    Object.assign(formData.value, newVal);
  },
  { deep: true }
);

// 表单数据更新时，同步父->子组件数据
const formData = ref({});
watch(
  () => formData.value,
  newVal => {
    emit("updateForm", newVal);
  },
  { deep: true }
);

const CONFTYPE = {
  SELECT: "select",
  INPUT: "input",
  PREINPUT: "preInput",
  CASCADER: "cascader",
  TIME: "time",
  INPUTNUM: "inputNum",
  SLOT: "slot"
};
const handleConfType = conf => {
  let confType = conf.type ?? "slot";
  if (!Object.keys(conf).includes("type")) confType = "slot";
  return confType;
};

const formSize = ref<"default" | "small" | "large">("default");
// 仅展示显示 isShow 不为false 的表单项
const formItemList = computed(() => {
  return props.formInfo.filter(item => {
    item.type = handleConfType(item);
    return item.isShow !== false;
  });
});

const isTimeRange = item => {
  const type = item.tType || "date";
  return type.endsWith("range") ? "timeRange" : "";
};

const setStorageForm = () => {
  const key = storageKey || `${route.name as string}-formInfo`;
  localStorage.setItem(key, JSON.stringify(formData.value));
};
const getList = (isManual: boolean = false) => {
  if (hasStorage) {
    setStorageForm();
  }

  emit("getList", isManual);
};

const resetData = async () => {
  selectFormRef.value.resetFields();
  await nextTick();
  emit("resetForm");
};

const getActionBtnType = (item: ActionListItemType): ActionBtnType => {
  return (item.type ?? "primary") as ActionBtnType;
};

const getBtnDisabled = (disabled: boolean | (() => boolean)) => {
  if (disabled === undefined) return false;
  else if (typeof disabled === "function") {
    return !!disabled();
  }
  return !!disabled;
};

const proxy = getCurrentInstance();
let isHideSelectBox = ref(false);
const handleSelectForm = () => {
  // emitter.emit("fullScreenTable");
  isHideSelectBox.value = !isHideSelectBox.value;
  const formEl = selectFormRef.value?.$el; // 获取 DOM 元素

  if (!formEl) return;

  const formHeight = formEl.scrollHeight;

  if (!isHideSelectBox.value) {
    const formTrueHeight = formEl.offsetHeight || formHeight;
    console.log("🚀 ~ handleSelectForm ~ formTrueHeight:", formTrueHeight);
    emitter.emit("handleShowBtn", {
      isHideSelectBox: isHideSelectBox.value,
      formTrueHeight
    });

    formEl.style.height = "0";
    formEl.style.overflow = "hidden";

    // 使用单一动画方式
    requestAnimationFrame(() => {
      formEl.style.height = `${formHeight}px`;
      setTimeout(() => {
        formEl.style.overflow = "visible";
        formEl.style.height = "auto";
      }, 300); // 缩短时间避免冲突
    });
  } else {
    const currentHeight = formEl.offsetHeight;
    emitter.emit("handleShowBtn", {
      isHideSelectBox: isHideSelectBox.value,
      formTrueHeight: currentHeight
    });

    formEl.style.overflow = "hidden";
    formEl.style.height = `${currentHeight}px`;

    requestAnimationFrame(() => {
      formEl.style.height = "0";
    });
  }
};

// 根据传入defaultValue初始化表单字段值
const handleDefaultVal = () => {
  formInfo.forEach(conf => {
    if (conf.defaultValue !== undefined) {
      formData.value[conf.prop] = conf.defaultValue;
    }
    if (conf.preDefaultValue !== undefined) {
      formData.value[conf.preProp] = conf.preDefaultValue;
    }
  });
};

const selectFormRef = ref();
// 初始化表单字段（相当于定义响应式）
const initFormField = () => {
  selectFormRef.value && selectFormRef.value.resetFields();
};

// 根据字段type初始化表单字段默认值
const initFormFieldTypeValue = () => {
  const initType = ["slot", "time", "timeRange", "cascader"];
  const initItemList = formInfo.filter(item => initType.includes(item.type));
  const initArray = ["time", "timeRange", "cascader"];
  initItemList.forEach(item => {
    if (initArray.includes(item.type)) formData.value[item.prop] = [];
    else formData.value[item.prop] = "";
  });
};

// 回显地址栏query的参数
const recoverQuery = () => {
  const queryParams = route.query;
  if (Object.keys(queryParams).length) {
    // this.handleQueryProdLine(queryParams);
    formData.value = Object.assign(formData.value, cloneDeep(queryParams));
    return;
  }
};

// 回显localstorage缓存
// 如果url有query参数，则不使用缓存了 不然加上缓存筛选项搜不到
const recoverCache = () => {
  const queryParams = route.query;
  if (!hasStorage || Object.keys(queryParams).length) return;

  const key = storageKey || `${route.name as string}-formInfo`;
  const storageVal = localStorage.getItem(key);

  try {
    if (storageVal) Object.assign(formData.value, JSON.parse(storageVal));
  } catch (err) {
    console.error("selectForm - recoverCache - err", err);
  }
};

// 根据传入的updateForm更新表单字段值
const updateFormData = () => {
  Object.assign(formData.value, props.updateForm);
};

// 通知初次完成数据更新
const emitInitGet = () => {
  nextTick(() => {
    emit("getList", false);
    emit("initGetList", formData.value);
  });
};

// 初始化表单的dom
let formDom = ref();
const initFormDom = () => {
  nextTick(() => {
    formDom.value = selectFormRef.value?.$el;
  });
};

defineExpose({
  setStorageForm
});

onMounted(() => {
  // 重要！！！
  // 重要！！！
  // 重要！！！
  // 字段取值： updateForm > 地址栏query > location缓存 > conf中的defaultvalue

  // 初始化表单字段（相当于定义响应式）
  // initFormField();
  // 根据字段type初始化表单字段默认值
  initFormFieldTypeValue();
  // 根据传入defaultValue初始化表单字段值
  handleDefaultVal();
  // 回显localstorage缓存
  recoverCache();
  // 回显地址栏query的参数
  recoverQuery();
  // 根据传入的updateForm更新表单字段值
  updateFormData();
  // 通知初次完成数据更新，注意内部使用了nexttick，故触发时机比父组件晚，
  // 父组件想操作接口入参，可在 updateFormData 或 onMounted 里进行
  emitInitGet();
  // 初始化表单的dom
  initFormDom();
});
</script>

<template>
  <div class="my-select-form">
    <el-form
      ref="selectFormRef"
      :model="formData"
      :size="formSize"
      :inline="true"
      :class="['form-container']"
    >
      <el-form-item
        v-for="item in formItemList"
        :key="item.title"
        :prop="item.prop"
        :class="[item.class, isTimeRange(item)]"
      >
        <template v-if="item.type === CONFTYPE.SELECT">
          <!-- select 组件原生支持搜索忽略大小写 -->
          <my-select
            v-model:form-data="formData"
            :conf="item"
            :options="allOptions"
          />
        </template>
        <template v-else-if="item.type === CONFTYPE.INPUT">
          <my-input v-model:form-data="formData" :conf="item" />
        </template>
        <template v-else-if="item.type === CONFTYPE.PREINPUT">
          <my-pre-input
            v-model:form-data="formData"
            :conf="item"
            :options="allOptions"
          />
        </template>
        <template v-else-if="item.type === CONFTYPE.CASCADER">
          <my-cascader
            v-model:form-data="formData"
            :conf="item"
            :options="allOptions"
          />
        </template>
        <template v-else-if="item.type === CONFTYPE.TIME">
          <my-date-picker v-model:form-data="formData" :conf="item" />
        </template>
        <template v-else-if="item.type === CONFTYPE.INPUTNUM">
          <my-input-number v-model:form-data="formData" :conf="item" />
        </template>
        <template v-else-if="item.type === CONFTYPE.SLOT">
          <slot :name="`item-${item.prop}`" :formData="formData" :item="item">
            <div>
              {{ JSON.stringify(item) }}
            </div>
          </slot>
        </template>
      </el-form-item>
      <!-- 搜索和重置按钮 -->
      <slot name="action">
        <el-form-item>
          <div class="flex flex-nowrap">
            <el-button
              v-if="showSearchBtn"
              class="!w-[95px] !text-[13px] !h-[28px]"
              type="primary"
              @click="getList(true)"
              >搜索</el-button
            >
            <el-button
              v-if="showResetBtn"
              class="!w-[95px] !text-[13px] !h-[28px]"
              @click="resetData"
              >重置</el-button
            >
          </div>
        </el-form-item>
      </slot>
    </el-form>
    <!-- 筛选项下方的操作按钮 -->
    <div class="actionList flex gap-2">
      <div v-for="item in actionBtnList" :key="item.title">
        <template v-if="item.type === 'slot'">
          <slot :name="`action-${item.prop}`" />
        </template>
        <template v-else>
          <el-button
            size="small"
            class="!text-[13px] !h-[28px]"
            :disabled="getBtnDisabled(item.disabled)"
            :type="getActionBtnType(item)"
            @click="item.click && item.click()"
          >
            {{ item.title }}
          </el-button>
        </template>
      </div>
      <!-- 展开/收起操作按钮 -->
      <el-button
        v-if="showToggleBtn"
        size="small"
        class="!w-[95px] !text-[12px] !h-[28px]"
        type="danger"
        @click="handleSelectForm"
      >
        <i
          :class="[isHideSelectBox ? 'el-icon-full-screen' : 'el-icon-crop']"
        />
        {{ isHideSelectBox ? "展开筛选栏" : "收起筛选栏" }}
      </el-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
// :deep(.el-form-item__content) {
//   width: 202px;
// }

.timeRange {
  :deep(.el-form-item__content) {
    width: 426px;
  }
  :deep(.el-range-editor.el-input__inner) {
    width: 100%;
  }
}

// :deep(.el-button) {
//   min-width: 95px;
// }

:deep(.el-form--inline .el-form-item) {
  margin-right: 22px;
}
</style>
```