import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';

const apiPort = process.env.PORT || '3000';

// 开发服务器把 /m 与 /m/* 回落到移动入口 m.html；生产由 Nest 的兜底中间件处理
function mobileEntry(): Plugin {
  return {
    name: 'familytree-mobile-entry',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? '';
        const path = url.split('?')[0].split('#')[0];
        const lastSegment = path.slice(path.lastIndexOf('/') + 1);
        const isPage = path === '/m' || (path.startsWith('/m/') && !lastSegment.includes('.'));
        if (isPage) req.url = `/m.html${url.slice(path.length)}`;
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [vue(), mobileEntry()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  base: '/',
  build: {
    rollupOptions: {
      input: {
        main: join(dirname(fileURLToPath(import.meta.url)), 'index.html'),
        mobile: join(dirname(fileURLToPath(import.meta.url)), 'm.html'),
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: `http://127.0.0.1:${apiPort}`,
        changeOrigin: true,
      },
    },
  },
});
