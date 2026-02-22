<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import MCommonform from "@/components/MCommonform/index.vue";
import type {
  FormItemConfigType,
  ActionListItemType
} from "@/components/type";

const router = useRouter();
const route = useRoute();
const id = route.query.id as string;

// 表单数据
const formData = reactive({
  title: "",
  description: "",
  status: 0,
  cover: "",
  content: ""
});

// 表单配置
const formInfo: FormItemConfigType[] = [
  {
    prop: "title",
    type: "input",
    title: "作品标题",
    placeholder: "请输入作品标题",
    attrs: {
      maxlength: 100
    }
  },
  {
    prop: "description",
    type: "input",
    title: "作品描述",
    placeholder: "请输入作品描述",
    attrs: {
      type: "textarea",
      rows: 4
    }
  },
  {
    prop: "status",
    type: "select",
    title: "状态",
    placeholder: "请选择状态",
    options: "statusOptions",
    value: "value",
    label: "label"
  },
  {
    prop: "cover",
    type: "input",
    title: "封面图片",
    placeholder: "请输入封面图片地址"
  },
  {
    prop: "content",
    type: "input",
    title: "作品内容",
    placeholder: "请输入作品内容",
    attrs: {
      type: "textarea",
      rows: 8
    }
  }
];

// 下拉框数据源
const allOptions = {
  statusOptions: [
    { value: 0, label: "草稿" },
    { value: 1, label: "发布" },
    { value: 2, label: "下架" }
  ]
};

// 操作按钮列表
const actionBtnList: ActionListItemType[] = [
  {
    title: "保存",
    type: "primary",
    click: submitForm
  },
  {
    title: "取消",
    type: "default",
    click: () => {
      router.push("/works/list");
    }
  }
];

// 提交表单
const submitForm = () => {
  console.log("提交表单", formData);
  // 模拟API请求
  setTimeout(() => {
    ElMessage.success(id ? "更新成功" : "创建成功");
    router.push("/works/list");
  }, 500);
};

// 重置表单
const resetForm = () => {
  console.log("重置表单");
};

// 初始化数据
const initData = () => {
  if (id) {
    // 模拟编辑模式，加载数据
    setTimeout(() => {
      Object.assign(formData, {
        title: `作品标题${id}`,
        description: `这是作品${id}的描述信息`,
        status: 1,
        cover: "https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png",
        content: `这是作品${id}的详细内容`
      });
    }, 300);
  }
};

onMounted(() => {
  initData();
});

// 导入ElMessage
import { ElMessage } from "element-plus";
</script>

<template>
  <div class="works-edit">
    <h2 class="text-2xl font-bold mb-6 text-gray-800">{{ id ? "编辑作品" : "新增作品" }}</h2>
    
    <!-- 表单 -->
    <MCommonform
      v-model:formData="formData"
      :formInfo="formInfo"
      :allOptions="allOptions"
      :actionBtnList="actionBtnList"
      @submit="submitForm"
      @reset="resetForm"
    />
  </div>
</template>

<style scoped>
.works-edit {
  height: 100%;
}
</style>