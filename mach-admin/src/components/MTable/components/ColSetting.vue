<script setup lang="ts">
import { useRoute } from "vue-router";
import {
  defineOptions,
  defineProps,
  onMounted,
  ref,
  defineEmits,
  nextTick
} from "vue";
import type {
  ColumnConfigType,
  ColSettingEmits,
  CheckedColType
} from "../../type";
import { cloneDeep } from "@/utils/common";

defineOptions({
  name: "ColSetting"
});

const props = defineProps({
  columns: {
    type: Array as () => ColumnConfigType[],
    default: () => []
  },
  // 使用筛选表头时控制某些表头必须展示不可隐藏
  requireProps: {
    type: Array,
    default: () => []
  },
  colSettingCacheKey: {
    type: String,
    default: ""
  },
  myTableRef: {
    type: Object
  }
});

const emit: ColSettingEmits = defineEmits<{
  (e: "updateCols", newColumns: any): void; //  设置列表信息及排序
}>();

const { requireProps, colSettingCacheKey } = props;
const route = useRoute();

// 列表字段设置
let tcsDialogVisible = ref<boolean>(false);
const lastDisplayColumns = ref<string[]>([]);
const displayColumns = ref<string[]>([]);
const lastHasCheckedColumns = ref<CheckedColType[]>([]);
const hasCheckedColumns = ref<CheckedColType[]>([]);
const allTableColumns = ref<Array<{ prop: string; label: string; disabled: boolean }>>([]);
const allTableColumnsMap: Map<string, ColumnConfigType> = new Map();
const _colSettingCacheKey: string =
  colSettingCacheKey || `${String(route.name)}-table-key`;

let isCheckAll = ref<boolean>(false);

const handleDisplayColChange = (isChecked: boolean, col: any) => {
  const prop = col.prop;
  if (isChecked) {
    hasCheckedColumns.value.push({
      prop,
      label: allTableColumnsMap.get(getColMapKey(col))!.label
    });
    return;
  }
  const propIndex = hasCheckedColumns.value.findIndex(col => col.prop === prop);
  hasCheckedColumns.value.splice(propIndex, 1);
};

// 全选或全部取消
const checkOrCancel = () => {
  if (isCheckAll.value) {
    // 初始化为原来全选的状态
    initDisplayColumns();
  } else {
    displayColumns.value = allTableColumns.value
      .filter(col => col.disabled)
      .map(col => col.prop);
  }
  isCheckAll.value = !isCheckAll.value;
  initHasCheckedCols();
};

// 初始化已选中的col
const initHasCheckedColums = () => {
  hasCheckedColumns.value = cloneDeep(allTableColumns.value);
  displayColumns.value = allTableColumns.value.map(col => col.prop);
};

// 重置列的选中情况
const resetSetting = () => {
  initDisplayColumns();
  initHasCheckedColums();
};

const handleColClose = (columnData: CheckedColType) => {
  const colIndex = hasCheckedColumns.value.findIndex(
    item => item.prop === columnData.prop
  );
  if (colIndex > -1) {
    const delColIndex = displayColumns.value.findIndex(
      colProp => colProp === columnData.prop
    );
    displayColumns.value.splice(delColIndex, 1);
    hasCheckedColumns.value.splice(colIndex, 1);
  }
};

// 取消或关闭弹窗的时候将选中和排序情况恢复到原来
const handleSettingDialogClosed = () => {
  hasCheckedColumns.value = cloneDeep(lastHasCheckedColumns.value);
  displayColumns.value = cloneDeep(lastDisplayColumns.value);
};

// 打开弹窗的时候保存当前选中和排序情况
const saveLastColSettingData = () => {
  lastHasCheckedColumns.value = cloneDeep(hasCheckedColumns.value);
  lastDisplayColumns.value = cloneDeep(displayColumns.value);
};

const handleTableColumnSetting = () => {
  tcsDialogVisible.value = true;
  saveLastColSettingData();
};

const handleTcsCancle = () => {
  tcsDialogVisible.value = false;
};

const settingColumnsStorage = () => {
  const colSettingHideFields: string[] = allTableColumns.value
    .filter(col => {
      return !displayColumns.value.includes(col.prop);
    })
    .map(item => item.prop);

  const colSettingSortFields: string[] = hasCheckedColumns.value.map(
    item => item.prop
  );
  const colSettingCacheData = {
    colSettingHideFields,
    colSettingSortFields
  };

  localStorage.setItem(
    _colSettingCacheKey,
    JSON.stringify(colSettingCacheData)
  );
};

const setTableColumns = () => {
  const newColumns = [];
  let tableTotalColWidth = 0;
  for (let i = 0; i < hasCheckedColumns.value.length; i++) {
    const colJson = allTableColumnsMap.get(
      getColMapKey(hasCheckedColumns.value[i])
    );
    if (colJson) {
      // 动态改变表格列的时候，colOrigin 可能为 undefined
      newColumns.push(colJson);
      const colWidth = colJson.minWidth || colJson.width
        ? +(colJson.minWidth || colJson.width)
        : 0;
      tableTotalColWidth += colWidth;
    }
  }

  emit("updateCols", newColumns);
};

const handleTcsOk = () => {
  setTableColumns();
  saveLastColSettingData();
  settingColumnsStorage();
  tcsDialogVisible.value = false;
};

const getColMapKey = (col: any) => {
  return `${col.prop || ""}-${col.label || ""}`;
};

const initColMap = () => {
  const columns = props.columns;
  columns.forEach(column => {
    allTableColumnsMap.set(getColMapKey(column), column);
  });
};

const initAllTableColumns = () => {
  const columns = props.columns;
  allTableColumns.value = columns
    .filter(column => column.prop || column.label)
    .map(column => {
      return {
        prop: column.prop,
        label: column.label,
        disabled: requireProps.includes(column.prop)
      };
    });
};

// 初始化
const initDisplayColumns = () => {
  displayColumns.value = allTableColumns.value.map(col => col.prop);
};

// 初始化或者同步displayColumns的数据（俩者基本保持一致）
const initHasCheckedCols = () => {
  hasCheckedColumns.value = displayColumns.value.map(colProp => {
    return {
      prop: colProp,
      label: allTableColumns.value.find(item => item.prop === colProp)!.label
    };
  });
};

const getColSettingStorage = () => {
  const colSettingStr = localStorage.getItem(_colSettingCacheKey);
  if (!colSettingStr) {
    return;
  }
  try {
    const colSetting = JSON.parse(colSettingStr);
    const { colSettingHideFields, colSettingSortFields } = colSetting;
    // 之前缓存的所有表格列字段
    const oriAllFields = new Set([
      ...colSettingHideFields,
      ...colSettingSortFields
    ]);
    // 现在存在的所有表格列字段
    const nowAllFields = allTableColumns.value.map(item => item.prop);
    // 在缓存后系统更新新增的列字段
    const newAddFieldsArr = allTableColumns.value
      .filter(item => {
        return !oriAllFields.has(item.prop);
      })
      .map(item => item.prop);
    // 在缓存后系统更新删除的列字段
    const newDelFieldsArr = [...oriAllFields].filter(prop => {
      return !nowAllFields.includes(prop);
    });
    // 系统更新后新增的字段直接展示，删除的字段之间丢弃
    displayColumns.value = [...colSettingSortFields, ...newAddFieldsArr].filter(
      prop => !newDelFieldsArr.includes(prop)
    );
    // 系统更新后新增的字段直接展示，删除的字段之间丢弃
    hasCheckedColumns.value = [...colSettingSortFields, ...newAddFieldsArr]
      .filter(prop => !newDelFieldsArr.includes(prop))
      .map(prop => {
        return {
          prop,
          label: allTableColumns.value.find(item => item.prop === prop)!.label
        };
      });
  } catch (err) {
    console.error("getColSettingStorage", err);
  }
};

const initColSetting = () => {
  initColMap();
  initAllTableColumns();

  // 没有缓存时的初始化
  if (!localStorage.getItem(_colSettingCacheKey)) {
    initDisplayColumns();
    initHasCheckedCols();
    return;
  }
  // 应用缓存
  getColSettingStorage();
  nextTick(() => {
    setTableColumns();
  });
};

onMounted(() => {
  initColSetting();
});
</script>

<template>
  <div class="cursor-pointer">
    <el-tooltip
      class="col-setting__tooltip"
      effect="dark"
      content="设置您的列表信息及排序"
      placement="top"
      :open-delay="300"
    >
      <el-icon
        color="#42b983"
        size="20px"
        style="float: right"
        @click="handleTableColumnSetting"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6">
          <path fill-rule="evenodd" d="M7.5 4.5a3 3 0 013-3h3a3 3 0 013 3v.75h-9V4.5zm0 3.75h9v-.75a1.5 1.5 0 00-1.5-1.5h-6a1.5 1.5 0 00-1.5 1.5v.75zM2.25 9h19.5v6a2.25 2.25 0 01-2.25 2.25H4.5A2.25 2.25 0 012.25 15v-6zM4.5 15a.75.75 0 00-.75.75v1.5a.75.75 0 00.75.75h15a.75.75 0 00.75-.75v-1.5a.75.75 0 00-.75-.75H4.5z" clip-rule="evenodd" />
        </svg>
      </el-icon>
    </el-tooltip>
    <el-dialog
      v-model="tcsDialogVisible"
      title="列表字段设置"
      width="850px"
      class="table-columns__dialog"
      @closed="handleSettingDialogClosed"
    >
      <div class="table__setting-content">
        <div class="need-display-columns columns-wrap">
          <div class="c__setting-title">
            勾选需要展示的字段
            <span class="reset-setting" @click="checkOrCancel">
              {{ isCheckAll ? "全部选中" : "全部取消" }}
            </span>
          </div>
          <div class="ndc__content">
            <el-checkbox-group v-model="displayColumns">
              <el-checkbox
                v-for="col in allTableColumns"
                :key="col.prop"
                :label="col.prop"
                :title="col.label"
                :disabled="col.disabled"
                class="column-name"
                @change="isChecked => handleDisplayColChange(isChecked, col)"
              >
                {{ col.label }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
        <div class="checked-columns columns-wrap">
          <div class="c__setting-title">
            显示顺序
            <span class="reset-setting" @click="resetSetting">重置</span>
          </div>
          <div class="ndc__content">
            <ul class="checked-columns__group">
              <li
                v-for="(item, index) in hasCheckedColumns"
                :key="item.prop"
                class="col-handle mb-[14px] flex items-center cursor-pointer"
                :title="item.label"
              >
                <el-icon>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5">
                    <path fill-rule="evenodd" d="M3 6.75A.75.75 0 013.75 6h16.5a.75.75 0 010 1.5H3.75A.75.75 0 013 6.75zM3 12a.75.75 0 01.75-.75h16.5a.75.75 0 010 1.5H3.75A.75.75 0 013 12zm0 5.25a.75.75 0 01.75-.75h16.5a.75.75 0 010 1.5H3.75a.75.75 0 01-.75-.75z" clip-rule="evenodd" />
                  </svg>
                </el-icon>
                <span class="ccg__item__text">{{ item.label }}</span>
                <el-icon @click="handleColClose(item)">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5">
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L10.94 12l-5.72 5.72a.75.75 0 101.06 1.06L12 13.06l5.72 5.72a.75.75 0 101.06-1.06L13.06 12l5.72-5.72a.75.75 0 00-1.06-1.06L12 10.94 6.28 5.22z" />
                  </svg>
                </el-icon>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <template v-slot:footer>
        <span>
          <el-button size="small" @click="handleTcsCancle">取 消</el-button>
          <el-button
            type="primary"
            size="small"
            style="margin-left: 6px"
            @click="handleTcsOk"
          >
            确 定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
@use "@/style/mixin.scss";

.col-close {
  cursor: pointer;
  float: right;
  margin-top: 2px;
}

.el-icon-setting {
  font-size: 20px;
  vertical-align: middle;
  margin-left: 22px;
  margin-bottom: 2px;
  color: #42b983;
}

.reset-setting {
  float: right;
  color: #3a84ff;
  cursor: pointer;
  &:hover {
    color: #1f6ed4;
  }
}

.table__setting-content {
  display: flex;
  justify-content: space-between;
  max-height: 520px;
  min-height: 162px;
}

.columns-wrap {
  border: 1px solid #b0bac5;
  overflow: auto;
}

.need-display-columns {
  width: 534px;
}

.checked-columns {
  margin-left: 14px;
  width: 262px;
}

.c__setting-title {
  padding: 0 16px;
  height: 40px;
  line-height: 40px;
  background: #f6f6f6;
}

.ndc__content {
  padding: 16px 12px 16px 16px;
  max-height: 476px;
  overflow: auto;
}

.checked-columns__group {
  list-style: none;
  padding-left: 0;
  margin-top: 0;
  margin-bottom: 0;
}

.ccg__item {
  margin-bottom: 14px;
}

.ccg__item__text {
  padding-left: 10px;
  width: 190px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
  vertical-align: top;
}

.col-close {
  cursor: pointer;
  float: right;
  margin-top: 2px;
}
</style>

<style scoped>
.table-columns__dialog {
  .column-name {
    width: 230px;
    margin-bottom: 14px;
    margin-right: 20px;
    .el-checkbox__label {
      width: 230px;
      overflow: hidden;
      text-overflow: ellipsis;
      vertical-align: middle;
    }
  }
}
</style>