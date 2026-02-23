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
import { mockApi, worksOptions } from "@/mock/index";
import type { WorksItem } from "@/mock/index";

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
    prop: "category",
    type: "select",
    title: "分类",
    placeholder: "请选择分类",
    options: "categoryOptions",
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
  statusOptions: worksOptions.status,
  categoryOptions: worksOptions.category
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
      prop: "category",
      label: "分类",
      width: 120,
      overflowTip: true
    },
    {
      prop: "client",
      label: "客户",
      width: 120,
      overflowTip: true
    },
    {
      prop: "budget",
      label: "预算",
      width: 100
    },
    {
      prop: "status",
      label: "状态",
      width: 100
    },
    {
      prop: "startDate",
      label: "开始日期",
      width: 150,
      type: "date",
      format: "YYYY-MM-DD"
    },
    {
      prop: "endDate",
      label: "结束日期",
      width: 150,
      type: "date",
      format: "YYYY-MM-DD"
    },
    {
      prop: "description",
      label: "作品描述",
      width: 300,
      overflowTip: true
    },
    {
      prop: "createdAt",
      label: "创建时间",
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
    1: '进行中',
    2: '已完成',
    3: '已暂停',
    4: '已取消'
  },
  category: {
    website: '网站设计',
    app: '移动应用',
    branding: '品牌设计',
    packaging: '包装设计',
    other: '其他'
  }
});

// 加载状态
const loading = ref(false);

// 获取列表数据
const getList = (isManual: boolean = false) => {
  loading.value = true;
  // 使用mock API获取数据
  mockApi.getWorksList().then((res: any) => {
    if (res.code === 200) {
      tableData.value = res.data.list;
      pagination.value.total = res.data.total;
    }
    loading.value = false;
  }).catch((err: any) => {
    console.error('获取作品列表失败:', err);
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
    <div class="mt-[20px]">
      <MTable
        :columns="columns"
        :tableData="tableData"
        :loading="loading"
        :pagination="pagination"
        :contentMap="contentMap"
        :resize="{
          containerClass: 'content-container',
          formClass: 'm-select-form',
          offset: 50
        }"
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