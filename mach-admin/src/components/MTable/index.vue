<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  watch,
  nextTick
} from "vue";
import { formatTime } from "@/utils/common";
import type {
  PaginationType,
  ColumnConfigType,
  MyTableEmits
} from "../type";
import ColSetting from "./components/ColSetting.vue";
import Pagination from "./components/Pagination.vue";
import emitter from "@/utils/eventBus";

defineOptions({
  name: "MTable"
});

const props = defineProps({
  // 用来更新表单数据 会用Object.assgin进行合并
  tableAttrs: {
    type: Object,
    default: () => ({})
  },
  // 表单配置信息
  autoHeight: {
    type: Boolean,
    default: false
  },
  // 所有下拉框数据源
  usePreAndNextPag: {
    type: Boolean,
    default: false
  },
  // 表格行列合并方法
  spanMethod: {
    type: Function,
    default: null
  },
  // 表格行列合并 -- 多行对应 当行列合并时，帮助选中时选中其他行，如选中spu时包括下多个sku
  selectedKey: {
    type: String,
    default: "id" // 示例：spu - sku 中的spu_id 或 id
  },
  // 表格行列合并 -- 单行对应，如spu下某个sku
  selectedMainKey: {
    type: String,
    default: "" // 示例：spu - sku 中的sku_id
  },
  // 是否有操作按钮
  tableData: {
    type: Array,
    default: () => []
  },
  // 是否有表单数据缓存
  columns: {
    type: Array as () => ColumnConfigType[],
    default: () => []
  },
  // 是否使用分页器
  usePagination: {
    type: Boolean,
    default: () => true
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
  draggable: {
    type: Boolean,
    default: false
  },
  draggableDom: {
    type: String,
    default: ""
  },
  // 拖拽手柄选择器
  dragHandle: {
    type: String,
    default: ""
  },
  // 计算页面resize后表格高度即父盒子 - 筛选表单盒子 = 表格盒子
  resize: {
    type: Object,
    default: () => undefined
  },
  // 表格内容映射 key:value 如 1：启用，2：禁用
  contentMap: {
    type: Object,
    default: () => ({})
  },
  // 分页器是否有缓存
  hasPagCache: {
    type: Boolean,
    default: true
  },
  // 是否使用表格表头筛选功能
  useColSetting: {
    type: Boolean,
    default: true
  },
  // 使用筛选表头时控制某些表头必须展示不可隐藏
  requireProps: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  // 表格高度 有可能因为传入 resize 被覆盖
  height: {
    type: Number,
    default: 500
  },
  singleSelect: {
    type: Boolean,
    default: false
  },
  // 表格主键
  rowKey: {
    type: String,
    default: "id"
  },
  colSettingCacheKey: {
    type: String,
    default: ""
  },
  isSimple: {
    type: Boolean,
    default: false
  }
});

const {
  requireProps,
  selectedKey,
  selectedMainKey,
  hasPagCache,
  pagStorageKey,
  autoHeight,
  singleSelect,
  resize
} = props;

const emit: MyTableEmits = defineEmits<{
  (e: "getList", value: boolean): void; // 获取列表数据
  (e: "currentSelectionChange", curRow: any, oldRow: any): void; // 更新选中的单行
  (e: "select", selection: any, row: any): void; // 更新选中的多行
  (e: "sortChange", column: any, prop: any, order: any): void; // 更新选中的多行
  (e: "updatePaginationInfo", _pagination: any, isCache: boolean): void; // 更新选中的多行
  (e: "updateCols", newColumns: any): void; // 更新选中的多行
  (e: "afterDragFunc", dragEvent: any): void; // 拖拽完成后的回调
}>();

const myTableRef = ref();

// 用作刷新表格，是否用 key 替代？
let showTable = ref(true);

const autoHeightClass = computed(() => {
  return autoHeight === true ? "autoHeight" : "";
});

const _nowData = computed(() => {
  return props.tableData;
});

const _columns = computed(() => {
  return props.columns.filter(item => item.isShow !== false);
});

const COLUMN_TYPE = {
  TAG: "tag",
  INDEX: "index",
  COMMON: "common",
  SWITCH: "switch",
  SELECTION: "selection",
  EXPAND: "expand",
  ACTION: "action",
  INPUT: "input",
  TIME: "time",
  IMAGE: "image",
  VIDEO: "video",
  LINK: "link",
  DATE: "date"
};

const getCommonContentStyle = (col: any, row: any) => {
  const basicStyle = {
    display: "inline-block",
    whiteSpace: "pre-line",
    width: "100%"
  };
  const maxHeightStyle = {
    maxHeight: col.maxHeight + "px",
    overflow: "auto"
  };
  return { ...basicStyle, ...(col.maxHeight ? maxHeightStyle : {}) };
};

const getColKey = (colConf: any, colType: string) => {
  return `${colConf.prop || "/"}-${colConf.label || "/"}-${colType}`;
};

const getColAlign = (colConf: any) => {
  return colConf.align ?? "center";
};

const getMiniColMinWidth = (colConf: any) => {
  return colConf.width ? undefined : colConf.minWidth || colConf.width || 55;
};

const getColMinWidth = (colConf: any) => {
  return colConf.width ? undefined : colConf.minWidth || colConf.width || 110;
};

// 获取交互组件的配置，如果没有设置，默认使用列的prop和公共组件配置
const getCompConf = (colConf: any) => {
  const conf = colConf?.conf ?? {};
  return Object.assign(
    {},
    {
      prop: colConf.prop
    },
    conf
  );
};

const getColFixed = (colConf: any) => {
  return colConf.fixed ?? false;
};

const getSortable = (colConf: any) => {
  return colConf.sortable ?? false;
};

const getShowOverflowlTip = (colConf: any) => {
  return colConf.overflowTip ?? true;
};

const getActionDisabled = (disabled: any, colConf: any) => {
  return typeof disabled === "function" ? disabled(colConf) : disabled;
};

const getLabelContent = (column: any, row: any) => {
  let label = column.label;
  if (column.labelData) label = column.labelData(row);

  // 如果content为0，则显示0；如果为null、undefined、空字符串等falsy值，则显示"-"
  return label !== null && label !== undefined && label !== "" ? label : "-";
};

const getColContent = (column: any, row: any) => {
  const prop = column.prop;
  let content = row[prop];
  if (column.data) content = column.data(row);
  else if (props.contentMap && props.contentMap[prop])
    content = props.contentMap[prop][content];
  // 如果content为0，则显示0；如果为null、undefined、空字符串等falsy值，则显示"-"
  return content !== null && content !== undefined && content !== ""
    ? content
    : "-";
};

let selectedList = ref([]);
const selectedNum = computed(() => {
  // 使用new set是因为需要处理嵌套表格会出现重复key
  if (!selectedList.value || !selectedList.value.length) {
    return 0;
  }
  
  if (selectedKey) {
    const uniqueKeys = new Set(
      selectedList.value
        .filter(item => !!item)
        .map(item => item[selectedKey])
    );
    return uniqueKeys.size;
  }
  
  return selectedList.value.length;
});

// 判断是否需要回显勾选
let isRestoreCheck = ref<boolean>(false);

// 翻页时意外触发clearSelection会触发选中事件（参数是空数组而不是预回显值），使得下一页预回显值消失, 以此做标识
let restoreChecking = ref<boolean>(false);

// 列表选中事件
const handleSelectChange = (eventList: any, row: any) => {
  // 翻页时触发clearSelection会触发选中事件（参数是空数组而不是预回显值），使得下一页预回显值消失,因此直接return
  if (restoreChecking.value) return;
  // 场景：行列合并的表格在勾选多页情况下，继续翻页勾选（需要考虑合并行的回显和勾选后对selectedList的数据同步）
  if (selectedMainKey) {
    // 去掉重复的sku_id 重复了
    const nowKeyList = eventList && eventList.map((item: any) => item[selectedKey]);
    let keyList = selectedList.value
      ? selectedList.value.map((item: any) => item[selectedKey])
      : [];
    keyList = keyList.filter(
      (item: any) => !_nowData.value.find((i: any) => i[selectedKey] == item)
    );
    const realKeyList = [...new Set([...keyList, ...nowKeyList])];
    // 先将 tableData内的清除，避免重复添加
    selectedList.value = selectedList.value
      ? selectedList.value.filter(
          (item: any) => !_nowData.value.find((i: any) => i[selectedKey] == item[selectedKey])
        )
      : [];
    // 再将 keyList列表中，tableData内的添加
    const hasAddKey = new Map();
    _nowData.value.forEach((item: any) => {
      // 第二个判断是因为只需要加一个子行对应的行，第二次不需要重复加了
      if (
        realKeyList.includes(item[selectedKey]) &&
        !hasAddKey.get(selectedKey)
      ) {
        selectedList.value.push(item);
        hasAddKey.set(selectedKey, 1);
      }
    });
    // 普通表格
  } else if (selectedKey) {
    // 当前已选中的行key
    const nowKeyList = eventList.map((item: any) => item[selectedKey]);
    // 上一次已选中的行key
    let keyList = selectedList.value
      ? selectedList.value.map((item: any) => item[selectedKey])
      : [];
    // 过滤出上一次已选中且不在当前页的行key
    keyList = keyList.filter(
      (item: any) => !_nowData.value.find((i: any) => i[selectedKey] == item)
    );
    // 将当前选中和之前选中的行合并,去重得出并集
    const realKeyList = [...new Set([...keyList, ...nowKeyList])];
    // 去除上一次当前页已存在的行，避免重复添加
    selectedList.value = selectedList.value
      ? selectedList.value.filter(
          (item: any) => !_nowData.value.find((i: any) => i[selectedKey] == item[selectedKey])
        )
      : [];
    // 添加这次当前页已存在的行，这样不用考虑这次选中是增还是减
    _nowData.value.forEach((item: any) => {
      if (realKeyList.includes(item[selectedKey])) {
        selectedList.value.push(item);
      }
    });
  } else {
    selectedList.value = eventList;
  }
};

// 回显选中情况
const restoreCheck = () => {
  // 翻页时触发clearSelection会触发选中事件（参数是空数组而不是预回显值），使得下一页预回显值消失
  restoreChecking.value = true;
  myTableRef.value.clearSelection();
  const keyList = [
    ...new Set(selectedList.value.map((item: any) => item[selectedKey]))
  ];
  keyList.forEach((item: any) => {
    const firstRow = _nowData.value.find((i: any) => i[selectedKey] == item);
    if (firstRow) {
      restoreChecking.value = false;
      myTableRef.value.toggleRowSelection(firstRow);
    }
  });
  restoreChecking.value = false;
};

const getSelectedList = () => {
  return selectedList.value;
};

const setSelectedList = (list: any) => {
  selectedList.value = list;
  restoreCheck();
};

const handleCurrentSelectionChange = (curRow: any, oldRow: any) => {
  if (!singleSelect) return;
  selectedList.value = [curRow];
  emit("currentSelectionChange", curRow, oldRow);
};

const handleSelect = (selection: any, row: any) => {
  emit("select", selection, row);
};

const sortChange = ({ column, prop, order }: any) => {
  emit("sortChange", column, prop, order);
};

const loadError = (err: any) => {
  // trackImgLoadError(err, this.$route);
};

const openLink = (url: string) => {
  if (!url) return;
  window.open(url, "_blank");
};

const getLabel = (label: any, row: any) => {
  return typeof label === "function" ? label(row) : label;
};

const getActionBtnSize = (item: any) => {
  return item.size ?? "small";
};

const getActionBtnType = (item: any) => {
  return item.type ?? "primary";
};

const getDateTime = (time: any, format: string) => {
  return time ? formatTime(time, format) : "-";
};

const getDisabled = (disabled: any, row: any) => {
  return typeof disabled === "function" ? disabled(row) : disabled;
};

const getColumnVideoUrl = (
  row: Record<string, any>,
  column: ColumnConfigType
) => {
  if (!column) return "";
  return column.prop ? row[column.prop] : "";
};

watch(
  () => props.tableData,
  () => {
    // 避免在表格数据变化时立即触发restoreCheck，可能导致递归更新
    // 只有当selectedList有值时才进行恢复检查
    if (isRestoreCheck.value && selectedList.value.length > 0) {
      // 使用nextTick避免同步更新导致的递归
      nextTick(() => {
        restoreCheck();
      });
    }
  }
);

const setTableRestoreCheck = () => {
  if (selectedList.value && selectedList.value.length)
    isRestoreCheck.value = true;
};

const clearAllSelection = () => {
  myTableRef.value.clearSelection();
  selectedList.value = [];
};

const updatePaginationInfo = (pagination: any, isCache: boolean) => {
  emit("updatePaginationInfo", pagination, isCache);
};

const updateCols = (newColumns: any) => {
  emit("updateCols", newColumns);
};

let _tableHeight = ref<number>(props.height ?? 500);

// 防抖函数
const debounce = (func: Function, wait: number) => {
  let timeout: number | null = null;
  return function(...args: any[]) {
    if (timeout) clearTimeout(timeout);
    timeout = window.setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
};

const setTableHeight = async () => {
  if (!resize) return;

  await nextTick();
  
  // 尝试多种可能的容器类名
  const containerClasses = [
    resize?.containerClass,
    "content-container",
    "app-main",
    "main-container",
    "container",
    "layout-content",
    "content-wrapper"
  ].filter(Boolean) as string[];
  
  let mainHeight: number | undefined;
  for (const cls of containerClasses) {
    const element = document.querySelector("." + cls);
    if (element) {
      mainHeight = element.offsetHeight;
      break;
    }
  }
  
  // 如果找不到容器元素，使用body的高度
  if (!mainHeight) {
    mainHeight = document.body.offsetHeight;
  }
  
  // 尝试多种可能的表单类名
  const formClasses = [
    resize?.formClass,
    "m-select-form",
    "select-form",
    "filter-form",
    "search-form"
  ].filter(Boolean) as string[];
  
  let headerHeight = 0;
  for (const cls of formClasses) {
    const element = document.querySelector("." + cls);
    if (element) {
      headerHeight = element.offsetHeight;
      break;
    }
  }
  
  // 动态计算边距和间距
  const offset = resize?.offset || 0;
  const padAndMarHeight = 129; // 81 + 48
  
  // 计算表格高度
  const height = Math.max(300, mainHeight - headerHeight - padAndMarHeight - offset);
  _tableHeight.value = height;
};

// 创建防抖版本的setTableHeight
const debouncedSetTableHeight = debounce(setTableHeight, 100);

const setTableResize = () => {
  if (!resize) return;
  window.addEventListener("resize", debouncedSetTableHeight, false);
  setTableHeight();
};

const removeResizeListener = () => {
  if (!resize) return;
  window.removeEventListener("resize", debouncedSetTableHeight, false);
};

defineExpose({
  getSelectedList,
  setSelectedList,
  clearAllSelection,
  setTableHeight
});

const relateSelectForm = (payload: any) => {
  const { isHideSelectBox, formTrueHeight } = payload;
  const oriTableHeight = _tableHeight.value;
  if (isHideSelectBox) {
    _tableHeight.value = oriTableHeight + formTrueHeight;
  } else {
    _tableHeight.value = oriTableHeight - formTrueHeight;
  }
};

const offEmitter = () => {
  emitter.off("handleShowBtn", relateSelectForm);
  removeResizeListener();
};

onMounted(() => {
  setTableRestoreCheck();
  setTableResize();
  emitter.on("handleShowBtn", relateSelectForm);
});

onUnmounted(() => {
  offEmitter();
});
</script>

<template>
  <div className="mt-[-20px]" v-if="_columns.length">
    <!-- 表格上方提示信息 -->
    <slot name="tableHeaderContent" />
    <ColSetting
      v-if="useColSetting && !isSimple"
      :myTableRef="myTableRef"
      :columns="columns"
      :colSettingCacheKey="colSettingCacheKey"
      :requireProps="requireProps"
      @updateCols="updateCols"
    />
    <el-table
      v-if="showTable"
      ref="myTableRef"
      v-loading="loading"
      :class="['table-container', autoHeightClass]"
      :data="_nowData"
      :height="autoHeight === true ? undefined : _tableHeight"
      :span-method="spanMethod"
      :row-key="rowKey ?? 'id'"
      :highlight-current-row="singleSelect"
      v-bind="tableAttrs"
      border
      @selection-change="handleSelectChange"
      @current-change="handleCurrentSelectionChange"
      @select="handleSelect"
      @sort-change="sortChange"
    >
      <!--表格每一列-->
      <template v-for="column in _columns">
        <!-- 序号表头 -->
        <el-table-column
          v-if="column.type === COLUMN_TYPE.INDEX"
          :key="column.label"
          :label="column.label"
          :header-align="'center'"
          :align="column.align || 'center'"
          :min-width="getMiniColMinWidth(column)"
          :fixed="column.fixed"
          type="index"
        />
        <!-- 单|多选选择框 -->
        <el-table-column
          v-else-if="column.type === COLUMN_TYPE.SELECTION"
          :key="getColKey(column, COLUMN_TYPE.SELECTION)"
          :reserve-selection="true"
          :align="getColAlign(column)"
          :header-align="'center'"
          type="selection"
          :min-width="getMiniColMinWidth(column)"
          :fixed="getColFixed(column)"
          :selectable="row => !getDisabled(column?.disabled, row)"
        />

        <!-- 拓展表头 -->
        <el-table-column
          v-else-if="column.type === COLUMN_TYPE.EXPAND"
          :key="getColKey(column, COLUMN_TYPE.EXPAND)"
          :width="column.width"
          :header-align="'center'"
          :align="getColAlign(column)"
          :min-width="getColMinWidth(column)"
          type="expand"
        >
          <template #default="scope">
            <slot name="expand" :row="scope.row">
              <span>{{ scope.row.name }}</span>
            </slot>
          </template>
        </el-table-column>

        <!-- 其他表头 -->
        <el-table-column
          v-else
          :key="getColKey(column, COLUMN_TYPE.COMMON)"
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :header-align="'center'"
          :align="getColAlign(column)"
          :min-width="getColMinWidth(column)"
          :sortable="getSortable(column)"
          :show-overflow-tooltip="getShowOverflowlTip(column)"
          :fixed="getColFixed(column)"
          :class-name="column.className"
        >
          <template #header="scope">
            <slot :name="`col-header-${column.prop}`" :row="scope.row">
              <span v-html="getLabelContent(column, scope.row)" />
            </slot>
          </template>
          <template #default="scope">
            <slot :name="`col-${column.prop}`" :row="scope.row">
              <!-- 常见文本场景 -->
              <template
                v-if="!column.type || column.type === COLUMN_TYPE.COMMON"
              >
                <span
                  v-html="getColContent(column, scope.row)"
                  :style="getCommonContentStyle(column, scope.row)"
                />
              </template>
              <!-- 开关场景 -->
              <template
                v-else-if="!column.type || column.type === COLUMN_TYPE.SWITCH"
              >
                <el-switch
                  v-model="scope.row[column.prop]"
                  :active-color="column?.conf?.activeColor"
                  :inactive-color="column?.conf?.inactiveColor"
                  :active-value="column?.conf?.activeValue ?? 1"
                  :inactive-value="column?.conf?.inactiveValue ?? 0"
                  :disabled="getActionDisabled(column?.conf?.['disabled'], scope.row)"
                  :before-change="column?.conf?.['beforeChange']"
                  @change="column.change && column.change(scope.row)"
                />
              </template>
              <!-- 图片场景 -->
              <template v-else-if="column.type === COLUMN_TYPE.IMAGE">
                <el-image
                  v-if="scope.row[column.prop] || scope.row[column.url]"
                  style="height: 88px"
                  :src="scope.row[column.prop] || scope.row[column.url]"
                  :preview-src-list="[
                    scope.row[column.prop] || scope.row[column.url]
                  ]"
                  :preview-teleported="true"
                  :hide-on-click-modal="true"
                  :fit="column.fit || 'contain'"
                  lazy
                  @error="loadError"
                />
                <span v-else>-</span>
              </template>
              <!-- 视频场景 -->
              <template v-else-if="column.type === COLUMN_TYPE.VIDEO">
                <video
                  class="w-full"
                  :src="getColumnVideoUrl(scope.row, column)"
                  :height="(column as any)?.videoHeight ?? 88"
                  controls
                />
              </template>
              <!-- 点击跳转链接场景 -->
              <template v-else-if="column.type === COLUMN_TYPE.LINK">
                <span
                  v-if="scope.row[column.prop]"
                  class="whitespace-break-spaces line-clamp-3 text-[#409EFF] cursor-pointer"
                  @click="() => openLink(scope.row[column.prop])"
                >
                  {{ scope.row[column.prop] }}
                </span>
                <span v-else>-</span>
              </template>
              <!-- 输入框场景 -->
              <template v-else-if="column.type === COLUMN_TYPE.INPUT">
                <el-input
                  v-model="scope.row[column.prop]"
                  :placeholder="`请输入${column.label}`"
                  style="width: 100%"
                  @change="column.change && column.change(scope.row)"
                />
              </template>
              <!-- 日期时间场景 -->
              <template v-else-if="column.type === COLUMN_TYPE.DATE">
                <span>
                  {{ getDateTime(scope.row[column.prop], column.format) }}
                </span>
              </template>
              <!-- 标签列表场景 -->
              <template v-else-if="column.type === COLUMN_TYPE.TAG">
                <div
                  v-if="
                    Array.isArray(scope.row[column.prop]) &&
                    scope.row[column.prop]?.length
                  "
                  class="label-list"
                >
                  <el-tag
                    v-for="(item, index) in scope.row[column.prop]"
                    :key="index"
                    style="margin-right: 6px; margin-bottom: 5px"
                  >
                    {{ item }}
                  </el-tag>
                </div>
                <el-tag
                  v-else-if="
                    typeof scope.row[column.prop] === 'string' &&
                    scope.row[column.prop]
                  "
                  >{{ scope.row[column.prop] || "-" }}
                </el-tag>
                <span v-else> - </span>
              </template>
              <!-- 操作栏场景 -->
              <template v-else-if="column.type === COLUMN_TYPE.ACTION">
                <div class="flex flex-wrap items-center justify-center gap-[8px]">
                  <el-button
                    v-for="(item, idx) in column.btnList"
                    :key="idx"
                    :size="getActionBtnSize(item)"
                    :type="getActionBtnType(item)"
                    :disabled="getActionDisabled(item.disabled, scope.row)"
                    @click="item.click && item.click(scope.row)"
                  >
                    {{ getLabel(item.label, scope.row) }}
                  </el-button>
                </div>
              </template>
            </slot>
          </template>
        </el-table-column>
      </template>
    </el-table>
    <!-- 分页 -->
    <Pagination
      v-if="usePagination && !isSimple"
      :hasPagCache="hasPagCache && !isSimple"
      :usePreAndNextPag="usePreAndNextPag"
      :selectedList="selectedList"
      :selectedKey="selectedKey"
      :pagination="pagination"
      :pagStorageKey="pagStorageKey"
      :myTableRef="myTableRef"
      @clearAllSelection="clearAllSelection"
      @updatePaginationInfo="updatePaginationInfo"
    />
  </div>
  <el-empty v-else description="暂无配置表格信息" class="w-full h-[300px]" />
</template>

<style scoped>
:deep(.el-form-item__content) {
  width: 202px;
}

.timeRange {
  :deep(.el-form-item__content) {
    width: 424px;
  }
  :deep(.el-range-editor.el-input__inner) {
    width: 100%;
  }
}

:deep(.el-button) {
  min-width: 0px;
}

:deep(.el-form--inline .el-form-item) {
  margin-right: 22px;
}

:deep(.el-switch__core) {
  width: 55px;
}

.label-list {
  max-height: 120px;
  overflow: auto;
  display: flex;
  flex-wrap: wrap;
}

:deep(.el-button + .el-button) {
  margin-left: 0;
}

:deep(.autoHeight) {
  .el-table__body-wrapper {
    height: auto !important;
  }
}
</style>