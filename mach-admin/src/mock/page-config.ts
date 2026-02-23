// 页面配置模块的mock数据

// 类型定义
export interface Option {
  label: string;
  value: string | number;
}

export interface PageConfigItem {
  id: number;
  pageName: string;
  pageType: string;
  status: number;
  description: string;
  updateBy: string;
  updatedAt: string;
}

export interface PageConfigOptions {
  pageType: Option[];
  status: Option[];
}

// 页面配置列表数据
export const pageConfigList: PageConfigItem[] = [
  {
    id: 1,
    pageName: '首页',
    pageType: 'home',
    status: 1,
    description: '网站首页配置',
    updateBy: 'admin',
    updatedAt: '2026-01-01 10:00:00'
  },
  {
    id: 2,
    pageName: '产品页',
    pageType: 'product',
    status: 1,
    description: '产品展示页面配置',
    updateBy: 'admin',
    updatedAt: '2026-01-02 14:30:00'
  },
  {
    id: 3,
    pageName: '关于我们',
    pageType: 'about',
    status: 2,
    description: '公司介绍页面配置',
    updateBy: 'admin',
    updatedAt: '2026-01-03 09:15:00'
  },
  {
    id: 4,
    pageName: '联系我们',
    pageType: 'contact',
    status: 1,
    description: '联系方式页面配置',
    updateBy: 'admin',
    updatedAt: '2026-01-04 11:20:00'
  },
  {
    id: 5,
    pageName: '博客页',
    pageType: 'blog',
    status: 3,
    description: '公司博客页面配置',
    updateBy: 'admin',
    updatedAt: '2026-01-05 15:45:00'
  }
];

// 页面配置相关选项数据
export const pageConfigOptions: PageConfigOptions = {
  // 页面类型
  pageType: [
    { label: '首页', value: 'home' },
    { label: '产品页', value: 'product' },
    { label: '关于我们', value: 'about' },
    { label: '联系我们', value: 'contact' },
    { label: '博客页', value: 'blog' },
    { label: '其他', value: 'other' }
  ],
  // 页面状态
  status: [
    { label: '启用', value: 1 },
    { label: '禁用', value: 2 },
    { label: '维护中', value: 3 }
  ]
};