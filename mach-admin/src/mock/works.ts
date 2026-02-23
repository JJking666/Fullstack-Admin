// 作品模块的mock数据

// 类型定义
export interface Option {
  label: string;
  value: string | number;
}

export interface WorksItem {
  id: number;
  title: string;
  category: string;
  status: number;
  client: string;
  budget: number;
  startDate: string;
  endDate: string;
  description: string;
  createdBy: string;
  createdAt: string;
}

export interface WorksOptions {
  category: Option[];
  status: Option[];
  clientType: Option[];
}

// 作品列表数据
export const worksList: WorksItem[] = [
  {
    id: 1,
    title: '品牌官网设计',
    category: 'website',
    status: 1,
    client: '科技公司',
    budget: 50000,
    startDate: '2026-01-01',
    endDate: '2026-01-15',
    description: '为科技公司设计现代化品牌官网',
    createdBy: 'admin',
    createdAt: '2026-01-01 10:00:00'
  },
  {
    id: 2,
    title: '移动应用UI设计',
    category: 'app',
    status: 2,
    client: '金融机构',
    budget: 80000,
    startDate: '2026-01-10',
    endDate: '2026-01-30',
    description: '金融移动应用的用户界面设计',
    createdBy: 'admin',
    createdAt: '2026-01-10 14:30:00'
  },
  {
    id: 3,
    title: '企业VI设计',
    category: 'branding',
    status: 3,
    client: '制造企业',
    budget: 30000,
    startDate: '2026-01-05',
    endDate: '2026-01-20',
    description: '企业视觉识别系统设计',
    createdBy: 'admin',
    createdAt: '2026-01-05 09:15:00'
  },
  {
    id: 4,
    title: '电商平台改版',
    category: 'website',
    status: 1,
    client: '零售公司',
    budget: 100000,
    startDate: '2026-01-15',
    endDate: '2026-02-15',
    description: '电商平台用户体验改版设计',
    createdBy: 'admin',
    createdAt: '2026-01-15 11:20:00'
  },
  {
    id: 5,
    title: '产品包装设计',
    category: 'packaging',
    status: 2,
    client: '食品公司',
    budget: 25000,
    startDate: '2026-01-20',
    endDate: '2026-02-05',
    description: '新产品系列包装设计',
    createdBy: 'admin',
    createdAt: '2026-01-20 15:45:00'
  }
];

// 作品相关选项数据
export const worksOptions: WorksOptions = {
  // 作品分类
  category: [
    { label: '网站设计', value: 'website' },
    { label: '移动应用', value: 'app' },
    { label: '品牌设计', value: 'branding' },
    { label: '包装设计', value: 'packaging' },
    { label: '其他', value: 'other' }
  ],
  // 作品状态
  status: [
    { label: '进行中', value: 1 },
    { label: '已完成', value: 2 },
    { label: '已暂停', value: 3 },
    { label: '已取消', value: 4 }
  ],
  // 客户类型
  clientType: [
    { label: '科技公司', value: 'tech' },
    { label: '金融机构', value: 'finance' },
    { label: '制造企业', value: 'manufacturing' },
    { label: '零售公司', value: 'retail' },
    { label: '食品公司', value: 'food' },
    { label: '其他', value: 'other' }
  ]
};// 作品模块的mock数据

// 类型定义
export interface Option {
  label: string;
  value: string | number;
}

export interface WorksItem {
  id: number;
  title: string;
  category: string;
  status: number;
  client: string;
  budget: number;
  startDate: string;
  endDate: string;
  description: string;
  createdBy: string;
  createdAt: string;
}

export interface WorksOptions {
  category: Option[];
  status: Option[];
  clientType: Option[];
}

// 作品列表数据
export const worksList: WorksItem[] = [
  {
    id: 1,
    title: '品牌官网设计',
    category: 'website',
    status: 1,
    client: '科技公司',
    budget: 50000,
    startDate: '2026-01-01',
    endDate: '2026-01-15',
    description: '为科技公司设计现代化品牌官网',
    createdBy: 'admin',
    createdAt: '2026-01-01 10:00:00'
  },
  {
    id: 2,
    title: '移动应用UI设计',
    category: 'app',
    status: 2,
    client: '金融机构',
    budget: 80000,
    startDate: '2026-01-10',
    endDate: '2026-01-30',
    description: '金融移动应用的用户界面设计',
    createdBy: 'admin',
    createdAt: '2026-01-10 14:30:00'
  },
  {
    id: 3,
    title: '企业VI设计',
    category: 'branding',
    status: 3,
    client: '制造企业',
    budget: 30000,
    startDate: '2026-01-05',
    endDate: '2026-01-20',
    description: '企业视觉识别系统设计',
    createdBy: 'admin',
    createdAt: '2026-01-05 09:15:00'
  },
  {
    id: 4,
    title: '电商平台改版',
    category: 'website',
    status: 1,
    client: '零售公司',
    budget: 100000,
    startDate: '2026-01-15',
    endDate: '2026-02-15',
    description: '电商平台用户体验改版设计',
    createdBy: 'admin',
    createdAt: '2026-01-15 11:20:00'
  },
  {
    id: 5,
    title: '产品包装设计',
    category: 'packaging',
    status: 2,
    client: '食品公司',
    budget: 25000,
    startDate: '2026-01-20',
    endDate: '2026-02-05',
    description: '新产品系列包装设计',
    createdBy: 'admin',
    createdAt: '2026-01-20 15:45:00'
  }
];

// 作品相关选项数据
export const worksOptions: WorksOptions = {
  // 作品分类
  category: [
    { label: '网站设计', value: 'website' },
    { label: '移动应用', value: 'app' },
    { label: '品牌设计', value: 'branding' },
    { label: '包装设计', value: 'packaging' },
    { label: '其他', value: 'other' }
  ],
  // 作品状态
  status: [
    { label: '进行中', value: 1 },
    { label: '已完成', value: 2 },
    { label: '已暂停', value: 3 },
    { label: '已取消', value: 4 }
  ],
  // 客户类型
  clientType: [
    { label: '科技公司', value: 'tech' },
    { label: '金融机构', value: 'finance' },
    { label: '制造企业', value: 'manufacturing' },
    { label: '零售公司', value: 'retail' },
    { label: '食品公司', value: 'food' },
    { label: '其他', value: 'other' }
  ]
};