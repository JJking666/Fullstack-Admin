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
    prop: "title",
    type: "input",
    title: "作品标题",
    placeholder: "请输入作品标题"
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
    prop: "createTime",
    type: "time",
    title: "创建时间",
    tType: "daterange",
    format: "YYYY-MM-DD",
    valueFormat: "YYYY-MM-DD"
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
    title: "新增",
    type: "primary",
    click: () => {
      router.push("/works/edit");
    }
  }
];

// 表格列配置
const columns = ref<ColumnConfigType[]>([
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
    label: "作品ID",
    width: 120
  },
  {
    prop: "title",
    label: "作品标题",
    width: 200,
    overflowTip: true
  },
  {
    prop: "description",
    label: "作品描述",
    width: 300,
    overflowTip: true
  },
  {
    prop: "status",
    label: "状态",
    width: 100
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180,
    type: "date",
    format: "YYYY-MM-DD HH:mm:ss"
  },
  {
    prop: "updateTime",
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
          router.push(`/works/edit?id=${row.id}`);
        }
      },
      {
        label: "删除",
        type: "danger",
        size: "small",
        click: (row: any) => {
          // 执行删除操作
          console.log("删除作品", row.id);
        }
      }
    ]
  }
]);

// 表格数据
const tableData = ref<any[]>([]);

// 分页信息
const pagination = ref<PaginationType>({
  total: 0,
  currentPage: 1,
  pageSize: 20,
  pageSizes: [20, 30, 50, 100]
});

// 内容映射
const contentMap = ref({
  status: {
    0: '草稿',
    1: '发布',
    2: '下架'
  }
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
        id,
        title: `作品标题${id}`,
        description: `这是作品${id}的描述信息，用于展示作品的详细内容。`,
        status: Math.floor(Math.random() * 3),
        createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        updateTime: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString()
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
  pagination.value = newPagination;
  getList();
};

// 初始化
onMounted(() => {
  getList();
});
</script>

<template>
  <div class="works-list">
    <h2 class="text-2xl font-bold mb-6 text-gray-800">作品列表</h2>
    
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
        :columns="columns.value"
        :tableData="tableData.value"
        :loading="loading.value"
        :pagination="pagination.value"
        :contentMap="contentMap.value"
        @updatePaginationInfo="updatePaginationInfo"
      />
    </div>
  </div>
</template>

<style scoped>
.works-list {
  height: 100%;
}
</style>