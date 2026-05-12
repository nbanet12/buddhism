import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, '..', '');
  const devProxyTarget = rootEnv.VITE_DEV_PROXY_API || 'http://localhost:3001';

  return {
    // 저장소 루트 `.env`의 `VITE_*` 등을 읽기
    envDir: '..',
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: devProxyTarget,
          changeOrigin: true,
          // 일부 환경에서 http-proxy가 소문자 헤더만 넘기면 백엔드가 본문을 읽지 못하는 사례가 있어
          // Content-Type·Content-Length를 명시적으로 다시 싣는다. (GitHub vite#17755 등 참고)
          configure(proxy) {
            type ProxyReq = { setHeader: (name: string, value: string) => void };
            type Req = { headers: Record<string, string | string[] | undefined> };
            type ProxyWithOn = { on: (ev: string, fn: (proxyReq: ProxyReq, req: Req) => void) => void };
            (proxy as unknown as ProxyWithOn).on('proxyReq', (proxyReq, req) => {
              const ct = req.headers['content-type'];
              if (ct) proxyReq.setHeader('Content-Type', Array.isArray(ct) ? ct[0]! : ct);
              const cl = req.headers['content-length'];
              if (cl) proxyReq.setHeader('Content-Length', Array.isArray(cl) ? cl[0]! : cl);
              const auth = req.headers.authorization;
              if (auth) proxyReq.setHeader('Authorization', Array.isArray(auth) ? auth[0]! : auth);
            });
          },
        },
      },
    },
  };
});
