<script setup lang="ts">
import {
  defineOptions,
  defineProps,
  watch,
  ref,
  defineEmits
} from "vue";
import { useRoute } from "vue-router";
import { cloneDeep } from "@/utils/common";
import type { PaginationType, PaginationEmits } from "../../type";

defineOptions({
  name: "Pagination"
});

const props = defineProps({
  // 分页器是否有缓存
  hasPagCache: {
    type: Boolean,
    default: true
  },
  usePreAndNextPag: {
    type: Boolean,
    default: false
  },
  // 使用筛选表头时控制某些表头必须展示不可隐藏
  selectedList: {
    type: Array,
    default: () => []
  },
  // 表格行列合并 -- 多行对应 当行列合并时，帮助选中时选中其他行，如选中spu时包括下多个sku
  selectedKey: {
    type: String,
    default: "" // 示例：spu - sku 中的spu_id 或 id
  },
  pagination: {
    // 搜索后会保留最后一页有效(有数据)页码
    type: Object as () => PaginationType, // 想回到第一页则在父组件设置this.pagination.currentPage = 1再发请求
    default: () => ({
      total: 0,
      currentPage: 1,
      pageSize: 20,
      pageSizes: [20, 30, 50, 100, 200]
    })
  },
  // 缓存key
  pagStorageKey: {
    type: String,
    default: ""
  },
  myTableRef: {
    type: Object
  }
});

const route = useRoute();
const emit: PaginationEmits = defineEmits<{
  (e: "clearAllSelection"): void; //  设置列表信息及排序
  (e: "updatePaginationInfo", pagination: any, isCache: boolean): void; //  设置列表信息及排序
}>();

const { hasPagCache, pagStorageKey, selectedKey } = props;

const _pagination = ref(props.pagination);
const _pagStorageKey = pagStorageKey || `${String(route.name)}-pageInfo-key`;

watch(
  () => props.pagination,
  newVal => {
    _pagination.value = Object.assign({}, _pagination.value, newVal);
  },
  { deep: true }
);

watch(
  () => _pagination.value.pageSize,
  () => {
    if (!hasPagCache) return;
    try {
      localStorage.setItem(_pagStorageKey, JSON.stringify(_pagination.value));
    } catch (err) {
      console.error("JSON.stringify(_pagination.value)", err);
    }
  }
);

watch(
  () => _pagination.value.currentPage,
  () => {
    if (!hasPagCache) return;
    try {
      localStorage.setItem(_pagStorageKey, JSON.stringify(_pagination.value));
    } catch (err) {
      console.error("JSON.stringify(_pagination.value)", err);
    }
  }
);

let selectedNum = computed(() => {
  // 使用new set是因为需要处理嵌套表格会出现重复key
  const selectedLen =
    props.selectedList &&
    [
      ...new Set(
        props.selectedList.filter(item => !!item).map(item => item[selectedKey])
      )
    ].length;

  if (selectedKey) {
    return selectedLen;
  }
  return props.selectedList && props.selectedList.length;
});

const handleCurrentChange = (current: number) => {
  _pagination.value.currentPage = current;
  emit("updatePaginationInfo", _pagination.value, true);
};

const handleSizeChange = (size: number) => {
  _pagination.value.pageSize = size;
  _pagination.value.currentPage = 1;
  emit("updatePaginationInfo", _pagination.value, true);
};

const clearSelection = () => {
  emit("clearAllSelection");
};

const usePrePage = () => {
  if (_pagination.value.currentPage > 1) {
    _pagination.value.currentPage--;
    emit("updatePaginationInfo", _pagination.value, true);
  }
};

const useNextPage = () => {
  if (_pagination.value.currentPage < Math.ceil(_pagination.value.total / _pagination.value.pageSize)) {
    _pagination.value.currentPage++;
    emit("updatePaginationInfo", _pagination.value, true);
  }
};

const computedProperty = require('vue').computed;
const computed = computedProperty;
</script>

<template>
  <div class="pagination-container">
    <div class="pagination-left">
      <span v-if="selectedKey || props.selectedList.length" class="selected-count">
        已选择 {{ selectedNum }} 项
        <el-button
          size="small"
          type="primary"
          text
          @click="clearSelection"
        >
          清空
        </el-button>
      </span>
    </div>
    <div class="pagination-right">
      <div v-if="usePreAndNextPag" class="pre-next-page">
        <el-button
          size="small"
          type="primary"
          :disabled="_pagination.currentPage <= 1"
          @click="usePrePage"
        >
          上一页
        </el-button>
        <el-button
          size="small"
          type="primary"
          :disabled="_pagination.currentPage >= Math.ceil(_pagination.total / _pagination.pageSize)"
          @click="useNextPage"
        >
          下一页
        </el-button>
      </div>
      <div class="pagination">
        <el-pagination
          v-model:current-page="_pagination.currentPage"
          v-model:page-size="_pagination.pageSize"
          :page-sizes="_pagination.pageSizes"
          layout="total, sizes, prev, pager, next, jumper"
          :total="_pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #f9f9f9;
  border-top: 1px solid #e4e7ed;
}

.pagination-left {
  display: flex;
  align-items: center;
}

.selected-count {
  margin-right: 16px;
  font-size: 14px;
  color: #606266;
}

.pagination-right {
  display: flex;
  align-items: center;
}

.pre-next-page {
  margin-right: 16px;
}

.pagination {
  display: flex;
  align-items: center;
}
</style>