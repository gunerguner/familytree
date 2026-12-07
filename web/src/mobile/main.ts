import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from '@/app.vue';
import { setUnauthorizedHandler } from '@/api/client';
import { useSessionStore } from '@/stores/session';
import { crossEntryTarget, detectMobileTarget } from '@/mobile/env';
import { router } from '@/mobile/router';
import '@/styles/main.css';
import '@/mobile/mobile.css';

// 桌面设备误入移动入口时回到桌面，判断只看媒体查询
const backToDesktop = crossEntryTarget({
  entry: 'mobile',
  pathname: location.pathname,
  search: location.search,
  mobileTarget: detectMobileTarget(),
});

if (backToDesktop) {
  location.replace(backToDesktop);
} else {
  const app = createApp(App);
  const pinia = createPinia();
  app.use(pinia);
  app.use(router);
  setUnauthorizedHandler(() => {
    useSessionStore().clear();
    const current = router.currentRoute.value;
    if (current.path !== '/m/login') {
      void router.replace({ path: '/m/login', query: { redirect: current.fullPath } });
    }
  });
  app.mount('#app');
}
