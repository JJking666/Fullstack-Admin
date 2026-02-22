## 表格组件
```vue
<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  watch,
  nextTick,
  onActivated
} from "vue";
import { formatTime } from "@/utils/common";
import type {
  PaginationType,
  ColumnConfigType,
  MyTableEmits
} from "../type.ts";
import ColSetting from "./components/ColSetting.vue";
import Pagination from "./components/Pagination.vue";
import emitter from "@/utils/eventBus.js";
import Sortable from "sortablejs";
import MyVideo from "@/components/MyVideo/src/index.vue";
// import { useFullscreen } from "@vueuse/core";
defineOptions({
  name: "MySelectForm"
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
    type: Array as PropType<ColumnConfigType[]>,
    default: () => []
  },
  // 是否使用分页器
  usePagination: {
    type: Boolean,
    default: () => true
  },
  pagination: {
    // 搜索后会保留最后一页有效(有数据)页码
    type: Object as PropType<PaginationType>, // 想回到第一页则在父组件设置this.pagination.currentPage = 1再发请求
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
    // default: ()=>({
    //     containerClass:'',  //父盒子类名，用来获取盒子高度
    //     formClass:'', //表单盒子类名
    //     offset:0     // 用作高度手动微调
    // })
  },
  // 表格内容映射 key:value 如 1：启用，2：禁用
  contentMap: {
    type: Object,
    default: () => {}
  },
  // 分页器是否有缓存
  hasPagCache: {
    type: Boolean,
    default: true
  },
  // 是否使用表格表头筛选功能
  useColSetting: {
    type: Boolean as PropType<boolean>,
    default: true
  },
  // // 格表头筛选缓存key
  // colStorageKey: {
  //   type: String,
  //   default: ""
  // },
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
    type: Boolean as PropType<boolean>,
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

// const reactiveTableData = reactive([...props.tableData]); // 创建响应式副本

// const _nowData = computed(() => {
//   return reactiveTableData;
// });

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

const getCommonContentStyle = (col, row) => {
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

const getColKey = (colConf, colType) => {
  return `${colConf.prop || "/"}-${colConf.label || "/"}-${colType}`;
};

const getColAlign = colConf => {
  return colConf.align ?? "center";
};

const getMiniColMinWidth = colConf => {
  return colConf.width ? undefined : colConf.minWidth || colConf.width || 55;
};

const getColMinWidth = colConf => {
  return colConf.width ? undefined : colConf.minWidth || colConf.width || 110;
};

// 获取交互组件的配置，如果没有设置，默认使用列的prop和公共组件配置
const getCompConf = colConf => {
  const conf = colConf?.conf ?? {};
  return Object.assign(
    {},
    {
      prop: colConf.prop
    },
    conf
  );
};

const getColFixed = colConf => {
  return colConf.fixed ?? false;
};

const getSortable = colConf => {
  return colConf.sortable ?? false;
};

const getShowOverflowlTip = colConf => {
  return colConf.overflowTip ?? true;
};

const getActionDisabled = (disabled, colConf) => {
  return typeof disabled === "function" ? disabled(colConf) : disabled;
};

const getLabelContent = (column, row) => {
  let label = column.label;
  if (column.labelData) label = column.labelData(row);

  // 如果content为0，则显示0；如果为null、undefined、空字符串等falsy值，则显示"-"
  return label !== null && label !== undefined && label !== "" ? label : "-";
};

const getColContent = (column, row) => {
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
let selectedNum = computed(() => {
  // 使用new set是因为需要处理嵌套表格会出现重复key
  const selectedLen =
    selectedList.value &&
    [
      ...new Set(
        selectedList.value.filter(item => !!item).map(item => item[selectedKey])
      )
    ].length;

  if (selectedKey) {
    return selectedLen;
  }
  return selectedList.value && selectedList.value.length;
});
// 判断是否需要回显勾选
let isRestoreCheck = ref<boolean>(false);
// 翻页时意外触发clearSelection会触发选中事件（参数是空数组而不是预回显值），使得下一页预回显值消失, 以此做标识
let restoreChecking = ref<boolean>(false);

// 列表选中事件
const handleSelectChange = (eventList, row) => {
  // 翻页时触发clearSelection会触发选中事件（参数是空数组而不是预回显值），使得下一页预回显值消失,因此直接return
  if (restoreChecking.value) return;
  // 场景：行列合并的表格在勾选多页情况下，继续翻页勾选（需要考虑合并行的回显和勾选后对selectedList的数据同步）
  if (selectedMainKey) {
    // 去掉重复的sku_id 重复了
    const nowKeyList = eventList && eventList.map(item => item[selectedKey]);
    let keyList = selectedList.value
      ? selectedList.value.map(item => item[selectedKey])
      : [];
    keyList = keyList.filter(
      item => !_nowData.value.find(i => i[selectedKey] == item)
    );
    const realKeyList = [...new Set([...keyList, ...nowKeyList])];
    // 先将 tableData内的清除，避免重复添加
    selectedList.value = selectedList.value
      ? selectedList.value.filter(
          item => !_nowData.value.find(i => i[selectedKey] == item[selectedKey])
        )
      : [];
    // 再将 keyList列表中，tableData内的添加
    const hasAddKey = new Map();
    _nowData.value.forEach(item => {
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
    const nowKeyList = eventList.map(item => item[selectedKey]);
    // 上一次已选中的行key
    let keyList = selectedList.value
      ? selectedList.value.map(item => item[selectedKey])
      : [];
    // 过滤出上一次已选中且不在当前页的行key
    keyList = keyList.filter(
      item => !_nowData.value.find(i => i[selectedKey] == item)
    );
    // 将当前选中和之前选中的行合并,去重得出并集
    const realKeyList = [...new Set([...keyList, ...nowKeyList])];
    // 去除上一次当前页已存在的行，避免重复添加
    selectedList.value = selectedList.value
      ? selectedList.value.filter(
          item => !_nowData.value.find(i => i[selectedKey] == item[selectedKey])
        )
      : [];
    // 添加这次当前页已存在的行，这样不用考虑这次选中是增还是减
    _nowData.value.forEach(item => {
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
    ...new Set(selectedList.value.map(item => item[selectedKey]))
  ];
  keyList.forEach(item => {
    const firstRow = _nowData.value.find(i => i[selectedKey] == item);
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

const setSelectedList = list => {
  selectedList.value = list;
  restoreCheck();
};
const handleCurrentSelectionChange = (curRow, oldRow) => {
  if (!singleSelect) return;
  selectedList.value = [curRow];
  emit("currentSelectionChange", curRow, oldRow);
};

const handleSelect = (selection, row) => {
  emit("select", selection, row);
};

const sortChange = ({ column, prop, order }) => {
  emit("sortChange", column, prop, order);
};

const loadError = err => {
  // trackImgLoadError(err, this.$route);
};

const openLink = url => {
  if (!url) return;
  window.open(url, "_blank");
};

const getLabel = (label, row) => {
  return typeof label === "function" ? label(row) : label;
};

const getActionBtnSize = item => {
  return item.size ?? "small";
};

const getActionBtnType = item => {
  return item.type ?? "primary";
};

const getDateTime = (time, format) => {
  return time ? formatTime(time, format) : "-";
};

const getDisabled = (disabled, row) => {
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
    if (isRestoreCheck.value) restoreCheck();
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

const updatePaginationInfo = (pagination, isCache) => {
  emit("updatePaginationInfo", pagination, isCache);
};

const updateCols = (newColumns: any) => {
  emit("updateCols", newColumns);
};

// 拖拽相关方法
const handlerDrag = () => {
  if (props.draggable) {
    setTimeout(() => {
      rowDrop();
    }, 0);
  }
};

const rowDrop = () => {
  const tableComp = myTableRef.value;
  let tableEl = tableComp ? tableComp.$el : null;
  if (!tableEl) {
    return;
  }
  const tbody = tableEl.querySelectorAll(
    ".el-table__body-wrapper table > tbody"
  )[0];
  Sortable.create(tbody, {
    handle: props.dragHandle,
    animation: 300,
    onEnd: e => {
      // e.oldIndex为拖动一行原来的位置，e.newIndex为拖动后新的位置
      if (!selectedList.value || !selectedList.value.length) {
        /* eslint-disable */
        const targetRow = props.tableData.splice(e.oldIndex, 1)[0];
        props.tableData.splice(e.newIndex, 0, targetRow);
      }
      emit("afterDragFunc", e);
    }
  });
};

let _tableHeight = ref<number>(props.height ?? 500);

const setTableHeight = async () => {
  if (!resize) return;

  await nextTick();
  const containerClass = resize?.containerClass || "app-main";
  const formClass = resize?.formClass || "my-select-form";
  const offset = resize?.offset || 0;
  const mainHeight = document.querySelector("." + containerClass).offsetHeight;
  const headerHeight =
    document.querySelector("." + formClass)?.offsetHeight || 0;
  const padAndMarHeight = 81 + 48;
  const height = mainHeight - headerHeight - padAndMarHeight - offset;
  _tableHeight.value = height;
};

const setTableResize = () => {
  if (!resize) return;
  window.addEventListener("resize", setTableHeight, false);
  setTableHeight();
};

defineExpose({
  getSelectedList,
  setSelectedList,
  clearAllSelection,
  setTableHeight
});

// const el = useTemplateRef<HTMLElement>("myTableRef");
// const { isFullscreen, enter, exit, toggle } = useFullscreen(el);
const relateSelectForm = payload => {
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
};

onActivated(() => {
  setTableHeight();
});

onMounted(() => {
  setTableRestoreCheck();
  setTableResize();
  emitter.on("handleShowBtn", relateSelectForm);
  // 设置拖拽
  handlerDrag();
});

onUnmounted(() => {
  offEmitter();
});
</script>

<template>
  <div className="mt-[-20px]" v-if="_columns.length">
    <!-- 表格上方提示信息 -->
    <slot name="tableHeaderContent" />
    <!-- <el-button type="primary" size="small" @click="testFn">
      {{ isFullscreen ? "退出全屏" : "全屏" }}
    </el-button> -->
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
                  :disabled="
                    getActionDisabled(column?.conf?.['disabled'], scope.row)
                  "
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
                <my-video
                  class="w-full"
                  :src="getColumnVideoUrl(scope.row, column)"
                  :height="(column as any)?.videoHeight ?? 88"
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
                <my-input
                  :form-data="scope.row"
                  :conf="getCompConf(column)"
                  style="width: 100%"
                  @update:form-data="
                    scope.row[column.prop] = $event[column.prop]
                  "
                />
              </template>
              <!-- 日期组件场景 -->
              <template v-else-if="column.type === COLUMN_TYPE.TIME">
                <my-date-picker
                  :formData="scope.row"
                  :conf="getCompConf(column)"
                  @update:form-data="
                    scope.row[column.prop] = $event[column.prop]
                  "
              /></template>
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
                <div class="flex flex-wrap items-center justify-center gap-2">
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
    <pagination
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

<style lang="scss" scoped>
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
```

### 表格子组件 - ColSetting
```vue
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
  ColOptionType,
  CheckedColType
} from "../../type";
import { cloneDeep } from "@pureadmin/utils";
import draggable from "vuedraggable";

defineOptions({
  name: "ColSetting"
});

const props = defineProps({
  columns: {
    type: Array as PropType<ColumnConfigType[]>,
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
const allTableColumns = ref<ColOptionType[]>([]);
const allTableColumnsMap: Map<string, ColumnConfigType> = new Map();
const _colSettingCacheKey: string =
  colSettingCacheKey || `${String(route.name)}-table-key`;

let isCheckAll = ref<boolean>(false);

const handleDisplayColChange = (isChecked, col) => {
  const prop = col.prop;
  if (isChecked) {
    hasCheckedColumns.value.push({
      prop,
      label: allTableColumnsMap.get(getColMapKey(col)).label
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
  // showTable.value = false;
  const newColumns = [];
  let tableTotalColWidth = 0;
  for (let i = 0; i < hasCheckedColumns.value.length; i++) {
    const colJson = allTableColumnsMap.get(
      getColMapKey(hasCheckedColumns.value[i])
    );
    if (colJson) {
      // 动态改变表格列的时候，colOrigin 可能为 undefined
      newColumns.push(colJson);
      const colWidth =
        colJson.minWidth || colJson.width
          ? +(colJson.minWidth || colJson.width)
          : 0;
      tableTotalColWidth += colWidth;
    }
  }
  const tableDomWidth = props.myTableRef.$el.offsetWidth;

  if (tableTotalColWidth < tableDomWidth) {
    newColumns.forEach(item => {
      item.minWidth = 0;
    });
  }

  emit("updateCols", newColumns);

  // nextTick(() => {
  //   // 强制刷新表格，否则拖拽顺序不生效
  //   showTable.value = true;
  // });
};

const handleTcsOk = () => {
  setTableColumns();
  saveLastColSettingData();
  settingColumnsStorage();
  tcsDialogVisible.value = false;
};

const getColMapKey = col => {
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
      label: allTableColumns.value.find(item => item.prop === colProp).label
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
          label: allTableColumns.value.find(item => item.prop === prop).label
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
        ><Setting
      /></el-icon>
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
            <draggable
              v-model="hasCheckedColumns"
              tag="ul"
              class="checked-columns__group"
              item-key="prop"
              handle=".col-handle"
            >
              <template #item="{ element }">
                <li
                  v-if="!requireProps.includes(element.prop)"
                  :key="element.prop"
                  className="col-handle mb-[14px] flex items-center cursor-pointer"
                  :title="element.label"
                >
                  <el-icon><Rank /></el-icon>
                  <span class="ccg__item__text">{{ element.label }}</span>
                  <el-icon @click="handleColClose(element)"><Close /></el-icon>
                </li>
              </template>
            </draggable>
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

<style lang="scss" scoped>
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
  @include mixin.small-scrollbar();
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

<style lang="scss">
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
```
### 表格子组件 - pagination
```vue
<script setup lang="ts">
import {
  defineOptions,
  defineProps,
  watch,
  ref,
  defineEmits,
  computed,
  onBeforeMount
} from "vue";
import { useRoute } from "vue-router";
import { cloneDeep } from "@pureadmin/utils";
import type { PaginationType, PaginationEmits } from "../../type.ts";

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
    type: Object as PropType<PaginationType>, // 想回到第一页则在父组件设置this.pagination.currentPage = 1再发请求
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

const clearAllSelection = () => {
  emit("clearAllSelection");
};

// 专用于不确定页数的场景(上下页)
const setLastPage = () => {
  const lastVal = _pagination.value.currentPage;
  _pagination.value.currentPage = lastVal - 1;
  emit("updatePaginationInfo", cloneDeep(_pagination.value));
};
// 专用于不确定页数的场景(上下页)
const setNextPage = () => {
  const lastVal = _pagination.value.currentPage;
  _pagination.value.currentPage = lastVal + 1;
  emit("updatePaginationInfo", cloneDeep(_pagination.value));
};
let pagTimer = null;
// 每页显示多少条
const handleSizeChange = pageSize => {
  if (pagTimer) clearTimeout(pagTimer);
  pagTimer = setTimeout(() => {
    const paginationData = {
      ..._pagination.value,
      pageSize
    };
    emit("updatePaginationInfo", paginationData);
  });
};

//切换页面
const handleCurrentChange = currentPage => {
  if (pagTimer) clearTimeout(pagTimer);
  pagTimer = setTimeout(() => {
    const paginationData = {
      ..._pagination.value,
      currentPage
    };
    emit("updatePaginationInfo", paginationData);
  });
};

const getPaginationCache = () => {
  // 如果URL有query参数，则不使用分页缓存，避免与业务逻辑冲突
  const queryParams = route.query;
  if (!hasPagCache) return;

  if (Object.keys(queryParams).length) {
    try {
      const cachePagination = localStorage.getItem(_pagStorageKey);
      const cachePaginationData = JSON.parse(cachePagination);
      cachePaginationData.currentPage = 1;
      localStorage.setItem(_pagStorageKey, JSON.stringify(cachePaginationData));
    } catch (err) {
      console.error("JSON.parse(cachePagination)", err);
    }
    return;
  }

  const cachePagination = localStorage.getItem(_pagStorageKey);
  try {
    if (cachePagination) {
      const cachePaginationData = JSON.parse(cachePagination);
      _pagination.value = Object.assign(
        {},
        _pagination.value,
        cachePaginationData,
        { total: 0 }
      );
      emit("updatePaginationInfo", cloneDeep(_pagination.value), true);
    }
  } catch (err) {
    console.error("JSON.parse(cachePagination)", err);
  }
};

onBeforeMount(() => {
  getPaginationCache();
});
</script>

<template>
  <div class="table-footer">
    <slot name="selected-num">
      <el-button
        v-show="selectedList && selectedList.length"
        type="text"
        class="selectedNum absolute"
      >
        已选中 {{ selectedNum }} 行数据
        <el-icon size="13px" style="float: right" @click="clearAllSelection"
          ><Close
        /></el-icon>
      </el-button>
    </slot>
    <div />
    <div v-if="usePreAndNextPag">
      <el-button
        type="primary"
        round
        :disabled="_pagination.currentPage === 1"
        @click="setLastPage"
      >
        上一页
      </el-button>
      <el-button type="primary" round @click="setNextPage">下一页</el-button>
    </div>
    <div v-else>
      <el-pagination
        v-model:current-page="_pagination.currentPage"
        v-model:page-size="_pagination.pageSize"
        :page-sizes="_pagination.pageSizes || [10, 20, 30, 50]"
        :total="_pagination.total"
        layout="total,sizes,prev,pager,next,jumper"
        class="float-right mt-2"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
```

### 表格子组件 - myInput
```vue
<script setup lang="ts">
import { onMounted, computed, type PropType } from "vue";
import type { FormItemConfigType } from "@/components/MySelectForm/type";

defineOptions({
  name: "MyInput"
});

const props = defineProps({
  formData: {
    type: Object as PropType<Object>
  },
  conf: {
    type: Object as PropType<FormItemConfigType>
  }
});

const _conf = computed(() => {
  const type = props.conf.type;
  const textAreaConf = {
    type: "textarea",
    rows: 4,
    minRows: 6,
    maxRows: 10
  };
  return type === "textarea"
    ? {
        ...textAreaConf,
        ...props.conf
      }
    : props.conf;
});

const label = _conf.value.title || _conf.value.label;
const emit = defineEmits<{
  (e: "update:formData", value: Record<string, any>): void;
}>();

// 创建计算属性
const compFieldVal = computed({
  get: () => {
    return props.formData[_conf.value.prop];
  },
  set: val => {
    emit("update:formData", { ...props.formData, [_conf.value.prop]: val });
  }
});

const getPlaceholder = computed(() => {
  return _conf.value["placeholder"] || `请输入${label ? label : ""}`;
});

const getClearable = computed(() => {
  return _conf.value["clearable"] ?? true;
});

const getDisabled = (disabled, conf) => {
  return typeof disabled === "function" ? disabled(conf) : disabled;
};

const getAutoSize = computed(() => {
  return { minRows: _conf.value.minRows, maxRows: _conf.value.maxRows };
});

const getType = computed(() => {
  return _conf.value?.type ?? "text";
});

const getStyle = computed(() => {
  const style = _conf.value?.attr?.style || _conf.value?.style || {};
  return Object.assign({}, { width: "202px" }, style);
});

onMounted(() => {});
</script>

<template>
  <el-input
    v-model="compFieldVal"
    :placeholder="getPlaceholder"
    :clearable="getClearable"
    :disabled="getDisabled(_conf['disabled'], _conf)"
    :type="getType"
    :maxlength="_conf?.maxlength"
    show-word-limit
    :autosize="getAutoSize"
    :style="getStyle"
    v-bind="_conf.attr"
    @blur="_conf?.blur && _conf?.blur($event)"
    @change="_conf?.change && _conf?.change($event)"
  />
</template>

<style lang="scss" scoped></style>
```

### 表格子组件 - 日期时间选择器
```vue
<script setup lang="ts">
import { onMounted, computed, type PropType } from "vue";
import type { FormItemConfigType } from "@/components/MySelectForm/type";

defineOptions({
  name: "MyDatePicker"
});

const props = defineProps({
  formData: {
    type: Object
  },
  conf: {
    type: Object as PropType<FormItemConfigType>
  }
});

const conf = props.conf;
const label = conf.title || conf.label;
const emit = defineEmits<{
  (e: "update:formData", value: Record<string, any>): void;
}>();

// 创建计算属性
const compFieldVal = computed({
  get: () => props.formData[conf.prop],
  set: val => emit("update:formData", { ...props.formData, [conf.prop]: val })
});

const getClearable = computed(() => {
  return conf.clearable || true;
});

const getPlaceholder = computed(() => {
  return conf["placeholder"] || `请选择${label}`;
});

const getType = computed(() => {
  return conf.tType || "datetimerange";
});

const getRangeSeparator = computed(() => {
  return conf.rangeSeparator || "至";
});

const getStartPlaceholder = computed(() => {
  return `${label}开始日期`;
});

const getEndPlaceholder = computed(() => {
  return `${label}结束日期`;
});

const getValueFormat = computed(() => {
  return conf.valueFormat || conf.format || "YYYY-MM-DD HH:mm:ss";
});

const getFormat = computed(() => {
  return conf.format || conf.valueFormat || "YYYY-MM-DD HH:mm:ss";
});

const getDisabled = (disabled, conf) => {
  return typeof disabled === "function" ? disabled(conf) : disabled;
};

const getStyle = computed(() => {
  const style = conf?.attr?.style || conf?.style || {};
  console.log("🚀 ~ getStyle ~ getStyle:", style);
  return Object.assign({}, {}, style);
});

const date = new Date();
const getDefaultTime = (type, defaultTime) => {
  if (defaultTime) return defaultTime;
  else if (type === "datetimerange")
    return [
      new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0),
      new Date(date.getFullYear(), date.getMonth(), 1, 23, 59, 59)
    ];
  else if (type === "datetime")
    return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0);
};

// const value1 = ref([]);
onMounted(() => {});
</script>

<template>
  <el-date-picker
    v-model="compFieldVal"
    :placeholder="getPlaceholder"
    :type="getType"
    :range-separator="getRangeSeparator"
    :start-placeholder="getStartPlaceholder"
    :end-placeholder="getEndPlaceholder"
    :value-format="getValueFormat"
    :format="getFormat"
    :clearable="getClearable"
    :default-time="getDefaultTime(conf.tType, conf['default-time'])"
    :disabled="getDisabled(conf['disabled'], conf)"
    :picker-options="conf['pickerOptions']"
    :style="getStyle"
    v-bind="conf.attr"
    @change="conf.change && conf.change($event)"
  />
</template>

<style lang="scss" scoped>
:deep(.el-date-editor.el-input) {
  .el-input__inner {
    width: 202px;
  }
  .el-input__suffix {
    right: 22px;
  }
}

:deep(.el-dropdown-menu__item) {
  text-align: center;
}
</style>
```