<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import MSelectForm from "@/components/MSelectForm/index.vue";
import MTable from "@/components/MTable/index.vue";
import type {
  FormItemConfigType,
  ActionListItemType,
  ColumnConfigType,
  PaginationType
} from "@/components/type";
import { mockApi, pageConfigOptions } from "@/mock/index";
import type { PageConfigItem } from "@/mock/index";

const router = useRouter();

// 筛选表单配置
const formInfo: FormItemConfigType[] = [
  {
    prop: "id",
    type: "input",
    title: "配置ID",
    placeholder: "请输入配置ID"
  },
  {
    prop: "pageName",
    type: "input",
    title: "页面名称",
    placeholder: "请输入页面名称"
  },
  {
    prop: "pageType",
    type: "select",
    title: "页面类型",
    placeholder: "请选择页面类型",
    options: "pageTypeOptions",
    value: "value",
    label: "label"
  },
  {
    prop: "status",
    type: "select",
    title: "状态",
    placeholder: "请选择状态",
    options: "statusOptions",
    value: "value",
    label: "label"
  }
];

// 下拉框数据源
const allOptions = {
  statusOptions: pageConfigOptions.status,
  pageTypeOptions: pageConfigOptions.pageType
};

// 操作按钮列表
const actionBtnList: ActionListItemType[] = [
  {
    title: "新增",
    type: "primary",
    click: () => {
      router.push("/page-config/edit");
    }
  }
];

// 表格列配置
const columns: ColumnConfigType[] = [
  {
    type: "selection",
    width: 60
  },
  {
    type: "index",
    label: "序号",
    width: 80
  },
  {
    prop: "id",
    label: "配置ID",
    width: 120
  },
  {
    prop: "pageName",
    label: "页面名称",
    width: 180,
    overflowTip: true
  },
  {
    prop: "pageType",
    label: "页面类型",
    width: 120,
    overflowTip: true
  },
  {
    prop: "status",
    label: "状态",
    width: 100
  },
  {
    prop: "description",
    label: "页面描述",
    width: 300,
    overflowTip: true
  },
  {
    prop: "updateBy",
    label: "更新人",
    width: 120
  },
  {
    prop: "updatedAt",
    label: "更新时间",
    width: 180,
    type: "date",
    format: "YYYY-MM-DD HH:mm:ss"
  },
  {
    type: "action",
    label: "操作",
    width: 200,
    btnList: [
      {
        label: "编辑",
        type: "primary",
        size: "small",
        click: (row: any) => {
          router.push(`/page-config/edit?id=${row.id}`);
        }
      },
      {
        label: "删除",
        type: "danger",
        size: "small",
        click: (row: any) => {
          // 执行删除操作
          console.log("删除页面配置", row.id);
        }
      }
    ]
  }
];

// 表格数据
const tableData = ref<any[]>([]);

// 分页信息
const pagination = reactive<PaginationType>({
  total: 0,
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 30, 50, 100]
});

// 加载状态
const loading = ref(false);

// 获取列表数据
const getList = (isManual: boolean = false) => {
  loading.value = true;
  // 使用mock API获取数据
  mockApi.getPageConfigList().then((res: any) => {
    if (res.code === 200) {
      tableData.value = res.data.list;
      pagination.total = res.data.total;
    }
    loading.value = false;
  }).catch((err: any) => {
    console.error('获取页面配置列表失败:', err);
    loading.value = false;
  });
};

// 重置表单
const resetForm = () => {
  // 重置表单数据
  console.log("重置表单");
  // 重新获取列表
  getList();
};

// 更新分页信息
const updatePaginationInfo = (newPagination: PaginationType, isCache: boolean) => {
  Object.assign(pagination, newPagination);
  getList();
};

// 初始化
onMounted(() => {
  getList();
});
</script>

<template>
  <div class="page-config-list">
    <h2 class="text-2xl font-bold mb-6 text-gray-800">页面配置列表</h2>
    
    <!-- 筛选表单 -->
    <MSelectForm
      :formInfo="formInfo"
      :allOptions="allOptions"
      :actionBtnList="actionBtnList"
      @getList="getList"
      @resetForm="resetForm"
    />
    
    <!-- 表格 -->
    <div class="mt-4">
      <MTable
        :columns="columns"
        :tableData="tableData"
        :loading="loading"
        :pagination="pagination"
        :contentMap="{
          status: {
            1: '启用',
            2: '禁用',
            3: '维护中'
          },
          pageType: {
            home: '首页',
            product: '产品页',
            about: '关于我们',
            contact: '联系我们',
            blog: '博客页',
            other: '其他'
          }
        }"
        :resize="{
          containerClass: 'content-container',
          formClass: 'm-select-form',
          offset: 20
        }"
        @updatePaginationInfo="updatePaginationInfo"
      />
    </div>
  </div>
</template>

<style scoped>
.page-config-list {
  height: 100%;
}
</style>