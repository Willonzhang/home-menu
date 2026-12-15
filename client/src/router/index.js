import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
    { path: '/dish/new', name: 'dishNew', component: () => import('@/views/DishEditView.vue') },
    { path: '/dish/:id', name: 'dishDetail', component: () => import('@/views/DishDetailView.vue') },
    { path: '/menu', name: 'menu', component: () => import('@/views/MenuView.vue') },
    { path: '/:pathMatch(.*)*', name: 'notFound', redirect: '/' },
  ],
})

export default router
