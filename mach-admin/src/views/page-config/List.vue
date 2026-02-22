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

const router = useRouter();

// 筛选表单配置
const formInfo: FormItemConfigType[] = [
  {
    prop: "pageId",
    type: "input",
    title: "页面ID",
    placeholder: "请输入页面ID"
  },
  {
    prop: "pageName",
    type: "input",
    title: "页面名称",
    placeholder: "请输入页面名称"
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
  statusOptions: [
    { value: 0, label: "禁用" },
    { value: 1, label: "启用" }
  ]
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
    prop: "pageId",
    label: "页面ID",
    width: 120
  },
  {
    prop: "pageName",
    label: "页面名称",
    width: 180,
    overflowTip: true
  },
  {
    prop: "pageUrl",
    label: "页面地址",
    width: 200,
    type: "link",
    overflowTip: true
  },
  {
    prop: "status",
    label: "状态",
    width: 100,
    contentMap: {
      status: {
        0: "禁用",
        1: "启用"
      }
    }
  },
  {
    prop: "operator",
    label: "操作人",
    width: 120
  },
  {
    prop: "updateTime",
    label: "更新时间",
    width: 180,
    type: "date",
    format: "YYYY-MM-DD HH:mm:ss"
  },
  {
    prop: "creator",
    label: "创建人",
    width: 120
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180,
    type: "date",
    format: "YYYY-MM-DD HH:mm:ss"
  },
  {
    prop: "version",
    label: "版本",
    width: 100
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
          router.push(`/page-config/edit?id=${row.pageId}`);
        }
      },
      {
        label: "删除",
        type: "danger",
        size: "small",
        click: (row: any) => {
          // 执行删除操作
          console.log("删除页面配置", row.pageId);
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
  // 模拟API请求
  setTimeout(() => {
    // 生成mock数据
    const mockData = Array.from({ length: pagination.pageSize }, (_, index) => {
      const id = (pagination.currentPage - 1) * pagination.pageSize + index + 1;
      return {
        pageId: `PAGE_${id.toString().padStart(3, '0')}`,
        pageName: `页面${id}`,
        pageUrl: `/page/${id}`,
        filterConfig: JSON.stringify({ filters: [] }),
        tableConfig: JSON.stringify({ columns: [] }),
        formConfig: JSON.stringify({ fields: [] }),
        status: Math.floor(Math.random() * 2),
        operator: "admin",
        updateTime: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString(),
        creator: "admin",
        createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        version: `v1.${id}`
      };
    });
    tableData.value = mockData;
    pagination.total = 100; // 模拟总数据量
    loading.value = false;
  }, 500);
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
            0: '禁用',
            1: '启用'
          }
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