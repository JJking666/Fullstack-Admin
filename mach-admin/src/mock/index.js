// Mock数据主文件
import { worksList, worksOptions } from './works';
import { pageConfigList, pageConfigOptions } from './page-config';

// 导出所有mock数据
export {
  worksList,
  worksOptions,
  pageConfigList,
  pageConfigOptions
};

// 模拟API请求函数
export const mockApi = {
  // 获取作品列表
  getWorksList: (params) => {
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
  getWorksOptions: () => {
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
  getPageConfigList: (params) => {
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
  getPageConfigOptions: () => {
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