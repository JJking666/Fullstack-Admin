<script setup lang="ts">
import {
  computed,
  onMounted,
  ref,
  watch,
  nextTick
} from "vue";
import type {
  FormItemConfigType,
  ActionListItemType
} from "../type";
import { cloneDeep } from "@/utils/common";
import MFormItem from "../MFormItem/index.vue";

defineOptions({
  name: "MCommonform"
});

const props = defineProps({
  // 表单数据
  formData: {
    type: Object,
    default: () => ({})
  },
  // 表单配置信息
  formInfo: {
    type: Array as () => FormItemConfigType[],
    default: () => []
  },
  // 所有下拉框数据源
  allOptions: {
    type: Object,
    default: () => ({})
  },
  // 操作按钮列表
  actionBtnList: {
    type: Array as () => ActionListItemType[],
    default: () => []
  },
  // 是否有操作按钮
  hasActionBtn: {
    type: Boolean,
    default: () => true
  },
  // 表单大小
  formSize: {
    type: String as () => "default" | "small" | "large",
    default: "default"
  },
  // 表单标签宽度
  labelWidth: {
    type: String | Number,
    default: "120px"
  }
});

const emit = defineEmits<{
  (e: "submit", value: any): void; // 提交表单
  (e: "reset"): void; // 重置表单
  (e: "update:formData", value: any): void; // 更新表单数据
}>();

const formRef = ref();

// 仅展示显示 isShow 不为false 的表单项
const formItemList = computed(() => {
  return props.formInfo.filter(item => {
    return item.isShow !== false;
  });
});

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return;
  await formRef.value.validate((valid: boolean, fields: any) => {
    if (valid) {
      emit("submit", props.formData);
    } else {
      console.log("error submit!");
      return false;
    }
  });
};

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields();
  emit("reset");
};

// 获取操作按钮类型
const getActionBtnType = (item: ActionListItemType) => {
  return item.type ?? "primary";
};

// 获取按钮禁用状态
const getBtnDisabled = (disabled: boolean | (() => boolean)) => {
  if (disabled === undefined) return false;
  else if (typeof disabled === "function") {
    return !!disabled();
  }
  return !!disabled;
};

onMounted(() => {
  // 初始化表单
  nextTick(() => {
    formRef.value?.resetFields();
  });
});
</script>

<template>
  <div class="m-common-form">
    <el-form
      ref="formRef"
      :model="formData"
      :size="formSize"
      :label-width="labelWidth"
      class="form-container"
    >
      <el-form-item
        v-for="item in formItemList"
        :key="item.prop"
        :prop="item.prop"
        :label="item.title"
        :class="[item.class]"
      >
        <MFormItem
          :formData="formData"
          :conf="item"
          :options="allOptions"
          @update:formData="emit('update:formData', $event)"
        />
      </el-form-item>
    </el-form>
    <!-- 表单下方的操作按钮 -->
    <div v-if="hasActionBtn" class="actionList flex gap-[8px] justify-end mt-[16px]">
      <div v-for="item in actionBtnList" :key="item.title">
        <template v-if="item.type === 'slot'">
          <slot :name="`action-${item.prop}`" />
        </template>
        <template v-else>
          <el-button
            :size="formSize"
            :disabled="getBtnDisabled(item.disabled)"
            :type="getActionBtnType(item)"
            @click="item.click && item.click()"
          >
            {{ item.title }}
          </el-button>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.form-container {
  background-color: #ffffff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.actionList {
  padding: 16px 20px;
  background-color: #f9f9f9;
  border-top: 1px solid #e4e7ed;
  border-radius: 0 0 8px 8px;
  margin-top: -1px;
}
</style>