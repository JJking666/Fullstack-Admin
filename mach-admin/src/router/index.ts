import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../components/Layout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/works/list'
    },
    {
      path: '/works',
      component: Layout,
      children: [
        {
          path: 'list',
          name: 'worksList',
          component: () => import('../views/works/List.vue'),
          meta: { title: '作品列表' }
        },
        {
          path: 'edit',
          name: 'worksEdit',
          component: () => import('../views/works/Edit.vue'),
          meta: { title: '作品编辑' }
        }
      ]
    },
    {
      path: '/page-config',
      component: Layout,
      children: [
        {
          path: 'list',
          name: 'pageConfigList',
          component: () => import('../views/page-config/List.vue'),
          meta: { title: '页面配置列表' }
        }
      ]
    }
  ],
})

export default router