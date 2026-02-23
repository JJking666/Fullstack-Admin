// Mock数据主文件
import { worksList, worksOptions, WorksItem, WorksOptions } from './works';
import { pageConfigList, pageConfigOptions, PageConfigItem, PageConfigOptions } from './page-config';

// 类型定义
export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

export interface ListResponse<T> {
  list: T[];
  total: number;
}

// 导出所有mock数据
export {
  worksList,
  worksOptions,
  pageConfigList,
  pageConfigOptions
};

// 导出类型
export type {
  WorksItem,
  WorksOptions,
  PageConfigItem,
  PageConfigOptions
};

// 模拟API请求函数
export const mockApi = {
  // 获取作品列表
  getWorksList: (params?: any): Promise<ApiResponse<ListResponse<WorksItem>>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: {
            list: worksList,
            total: worksList.length
          },
          message: 'success'
        });
      }, 300);
    });
  },
  
  // 获取作品相关选项
  getWorksOptions: (): Promise<ApiResponse<WorksOptions>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: worksOptions,
          message: 'success'
        });
      }, 200);
    });
  },
  
  // 获取页面配置列表
  getPageConfigList: (params?: any): Promise<ApiResponse<ListResponse<PageConfigItem>>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: {
            list: pageConfigList,
            total: pageConfigList.length
          },
          message: 'success'
        });
      }, 300);
    });
  },
  
  // 获取页面配置相关选项
  getPageConfigOptions: (): Promise<ApiResponse<PageConfigOptions>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: pageConfigOptions,
          message: 'success'
        });
      }, 200);
    });
  }
};// Mock数据主文件
import { worksList, worksOptions, WorksItem, WorksOptions } from './works';
import { pageConfigList, pageConfigOptions, PageConfigItem, PageConfigOptions } from './page-config';

// 类型定义
export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

export interface ListResponse<T> {
  list: T[];
  total: number;
}

// 导出所有mock数据
export {
  worksList,
  worksOptions,
  pageConfigList,
  pageConfigOptions
};

// 导出类型
export type {
  WorksItem,
  WorksOptions,
  PageConfigItem,
  PageConfigOptions
};

// 模拟API请求函数
export const mockApi = {
  // 获取作品列表
  getWorksList: (params?: any): Promise<ApiResponse<ListResponse<WorksItem>>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: {
            list: worksList,
            total: worksList.length
          },
          message: 'success'
        });
      }, 300);
    });
  },
  
  // 获取作品相关选项
  getWorksOptions: (): Promise<ApiResponse<WorksOptions>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: worksOptions,
          message: 'success'
        });
      }, 200);
    });
  },
  
  // 获取页面配置列表
  getPageConfigList: (params?: any): Promise<ApiResponse<ListResponse<PageConfigItem>>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: {
            list: pageConfigList,
            total: pageConfigList.length
          },
          message: 'success'
        });
      }, 300);
    });
  },
  
  // 获取页面配置相关选项
  getPageConfigOptions: (): Promise<ApiResponse<PageConfigOptions>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: pageConfigOptions,
          message: 'success'
        });
      }, 200);
    });
  }
};