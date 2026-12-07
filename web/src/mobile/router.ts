import { createRouter, createWebHistory } from 'vue-router';
import { useSessionStore } from '@/stores/session';
import LoginView from '@/views/login-view.vue';
import MSearchView from '@/mobile/views/m-search-view.vue';
import MTreeView from '@/mobile/views/m-tree-view.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/m/login', component: LoginView },
    { path: '/m/search', component: MSearchView },
    { path: '/m', component: MTreeView },
  ],
});

router.beforeEach(async (to) => {
  const session = useSessionStore();
  if (session.status === 'unknown') await session.bootstrap();
  if (to.path === '/m/login' && session.status === 'user') return { path: '/m' };
  if (to.path !== '/m/login' && session.status !== 'user') {
    return { path: '/m/login', query: { redirect: to.fullPath } };
  }
  return true;
});
