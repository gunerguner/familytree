import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from '@/app.vue';
import { setUnauthorizedHandler } from '@/api/client';
import { crossEntryTarget, detectMobileTarget } from '@/mobile/env';
import { router } from '@/router';
import { useSessionStore } from '@/stores/session';
import '@/styles/main.css';

// 手机访问桌面入口时换到移动端，判断只看媒体查询
const toMobile = crossEntryTarget({
  entry: 'desktop',
  pathname: location.pathname,
  search: location.search,
  mobileTarget: detectMobileTarget(),
});

if (toMobile) {
  location.replace(toMobile);
} else {
  const app = createApp(App);
  const pinia = createPinia();
  app.use(pinia);
  app.use(router);
  setUnauthorizedHandler(() => {
    useSessionStore().clear();
    if (router.currentRoute.value.path !== '/login') void router.replace('/login');
  });
  app.mount('#app');
}
