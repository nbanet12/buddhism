/// <reference types="vite/client" />

declare module '*.md?raw' {
  const content: string;
  export default content;
}

declare global {
  interface Window {
    /** test 프로토타입과 동일 — 호버 틸트 등에서 읽음 */
    __tweaks?: import('./types/site').TweakConfig;
  }
}

export {};
