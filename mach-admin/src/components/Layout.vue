<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

defineOptions({
  name: "Layout"
});

const route = useRoute();
const router = useRouter();
const isCollapse = ref(false);

// 菜单项
const menuItems = [
  {
    index: "/works",
    title: "作品模块",
    icon: "Document",
    children: [
      {
        index: "/works/list",
        title: "作品列表"
      },
      {
        index: "/works/edit",
        title: "作品编辑"
      }
    ]
  },
  {
    index: "/page-config",
    title: "页面配置",
    icon: "Setting",
    children: [
      {
        index: "/page-config/list",
        title: "页面配置列表"
      }
    ]
  }
];

// 切换菜单折叠状态
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value;
};

// 导航到指定路由
const navigateTo = (path: string) => {
  router.push(path);
};

// 检查当前路由是否激活
const isActive = (path: string) => {
  return route.path === path;
};

// 检查当前路由是否是子路由激活
const isParentActive = (parentPath: string) => {
  return route.path.startsWith(parentPath);
};
</script>

<template>
  <div class="h-screen flex flex-col font-sans">
    <!-- 顶部导航栏 -->
    <header class="bg-linear-to-r from-[#4460f5] to-[#367afa] text-white shadow-lg z-10 ">
      <div class="flex items-center justify-between h-14 px-[32px] py-[12px]">
        <div class="flex items-center gap-[12px]">
          <el-button
            type="info"
            circle
            icon="Menu"
            size="small"
            class="mr-4 bg-white/10 hover:bg-white/20 text-white border-none transition-all duration-300"
            @click="toggleCollapse"
          />
          <h2 class="font-bold flex items-center mb-0 text-xl text-[white]">
            后台管理系统
          </h2>
        </div>
        <div class="flex items-center ">
          <div class="flex items-center gap-[24px]">
            <el-badge value="3" :hidden="false" class="mr-1">
              <el-button circle icon="Bell" size="small" class="bg-white/10 hover:bg-white/20 text-white border-none transition-all duration-300" />
            </el-badge>
            <el-dropdown>
              <span class="flex items-center gap-[6px] cursor-pointer hover:text-blue-100 transition-colors duration-300">
                <el-avatar size="small" :src="'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" class="border-2 border-white/30" />
                <span class="font-medium text-[white]">管理员</span>
                <el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <el-icon class="mr-2"><User /></el-icon>
                    个人中心
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-icon class="mr-2"><Setting /></el-icon>
                    系统设置
                  </el-dropdown-item>
                  <el-dropdown-item divided>
                    <el-icon class="mr-2"><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <div class="flex flex-1 overflow-hidden">
      <!-- 左侧菜单栏 -->
      <aside class="bg-gradient-to-b from-[#F8FAFC] to-[#FFFFFF] shadow-md border-r border-gray-100 overflow-y-auto transition-all duration-300" :class="isCollapse ? 'w-16' : 'w-[240px]'">
        <el-menu
            :collapse="isCollapse"
            :default-active="route.path"
            class="h-full bg-transparent"
            router
            active-text-color="#165DFF"
            background-color="transparent"
            text-color="#4B5563"
          >
          <el-sub-menu
            v-for="item in menuItems"
            :key="item.index"
            :index="item.index"
          >
            <template #title>
              <el-icon :class="[isCollapse ? 'text-center' : '', 'w-5 h-5 text-[#165DFF]']">
                <component :is="item.icon" />
              </el-icon>
              <span v-if="!isCollapse" class="font-medium text-gray-700">{{ item.title }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.index"
              :index="child.index"
              class="hover:bg-blue-50 transition-all duration-300"
            >
              {{ child.title }}
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </aside>

      <!-- 右侧内容区域 -->
      <main class="content-container flex-1 bg-gray-50 p-6 overflow-y-auto">
        <div class="bg-white rounded-xl shadow-md p-[24px] min-h-[calc(100vh-128px)] transition-all duration-300 hover:shadow-lg">
          <!-- 子路由内容 -->
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>