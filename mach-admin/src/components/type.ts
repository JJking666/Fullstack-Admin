// 表单项配置类型
export interface FormItemConfigType {
  prop: string;
  type:
  | "select"
  | "input"
  | "textarea"
  | "preInput"
  | "cascader"
  | "time"
  | "inputNum"
  | "slot";
  // 通用属性
  title?: string;
  class?: string;
  isShow?: boolean;
  disabled?: boolean | (() => boolean);
  placeholder?: string;
  attrs?: Record<string, any>; // 组件原生属性

  // 下拉框类组件
  key?: string; // 选项唯一标识字段
  label?: string; // 选项显示字段
  value?: string; // 选项值字段
  clearable?: boolean;
  multiple?: boolean;
  filterable?: boolean;
  "collapse-tags"?: boolean;
  options?: string; // 关联的选项数据源key

  // 级联选择器
  "show-all-levels"?: boolean;
  checkStrictly?: boolean;
  emitPath?: boolean;
  expandTrigger?: "click" | "hover";

  // 预输入框(preInput)
  preProp?: string; // 前置选择框prop
  prePlaceholder?: string; // 前置选择框placeholder
  preClass?: string; // 前置选择框样式类

  // 时间选择器
  tType?: "date" | "daterange" | "datetime" | "datetimerange" | "months";
  format?: string; // 显示格式
  valueFormat?: string; // 绑定值格式
  "default-time"?: string[]; // 默认时间值
  rangeSeparator?: string; // 时间范围分隔符

  //input
  maxlength?: number;
  minlength?: number;
  showWordLimit?: boolean;

  //texteara
  rows?: number;
  maxRows?: number;
  minRows?: number;

  // 数字输入框
  min?: number;
  max?: number;

  // 默认值相关
  defaultValue?: any; // 当前字段默认值
  preDefaultValue?: any; // 前置字段默认值

  // 事件回调
  blur?: (value: any) => void;
  change?: (value: any) => void; // 值变更事件
  clear?: (value: any) => void; // 清空事件
  "visible-change"?: (visible: boolean) => void; // 下拉框显隐事件
  filterMethod?:
  | ((query: string) => void)
  | ((node: any, keyword: any) => boolean); // 筛选方法

  attr?: object; // el-组件原生属性
}

// 操作按钮类型
export type ActionListItemType = {
  /** 必须字段：按钮标题/唯一标识 */
  title: string;
  /** 按钮类型：'slot'表示插槽类型 */
  type?: "primary" | "success" | "warning" | "danger" | "info" | "slot";
  prop?: string;
  /** 禁用状态：支持布尔值或返回布尔值的函数 */
  disabled?: boolean | (() => boolean);
  /** 点击事件处理器（非slot类型时使用） */
  click?: () => void | (() => Function);
};

// 操作按钮类型
export type ActionBtnType =
  | ""
  | "default"
  | "success"
  | "text"
  | "warning"
  | "info"
  | "primary"
  | "danger";

// 分页类型
export interface PaginationType {
  total: number;
  currentPage: number;
  pageSize: number;
  pageSizes: number[];
}

// 表格列配置类型
export interface ColumnConfigType {
  prop?: string;
  label?: string;
  type?: string;
  width?: number | string;
  minWidth?: number | string;
  align?: string;
  fixed?: boolean | string;
  sortable?: boolean;
  overflowTip?: boolean;
  disabled?: boolean | ((row: any) => boolean);
  btnList?: Array<{
    label: string | ((row: any) => string);
    type?: string;
    size?: string;
    disabled?: boolean | ((row: any) => boolean);
    click?: (row: any) => void;
  }>;
  data?: (row: any) => any;
  labelData?: (row: any) => any;
  conf?: any;
  format?: string;
  isShow?: boolean;
  className?: string;
  maxHeight?: number;
  fit?: string;
  videoHeight?: number;
}

// 表格事件类型
export interface MyTableEmits {
  (e: "getList", value: boolean): void;
  (e: "currentSelectionChange", curRow: any, oldRow: any): void;
  (e: "select", selection: any, row: any): void;
  (e: "sortChange", column: any, prop: any, order: any): void;
  (e: "updatePaginationInfo", _pagination: any, isCache: boolean): void;
  (e: "updateCols", newColumns: any): void;
  (e: "afterDragFunc", dragEvent: any): void;
}

// 列设置事件类型
export interface ColSettingEmits {
  (e: "updateCols", newColumns: any): void;
}

// 列选项类型
export interface ColOptionType {
  prop: string;
  label: string;
  disabled: boolean;
}

// 已选列类型
export interface CheckedColType {
  prop: string;
  label: string;
}

// 分页事件类型
export interface PaginationEmits {
  (e: "clearAllSelection"): void;
  (e: "updatePaginationInfo", pagination: any, isCache: boolean): void;
}