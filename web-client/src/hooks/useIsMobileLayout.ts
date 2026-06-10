import { useSyncExternalStore } from 'react';

/** ScrollSection·vh 트랙 등 인터랙티브 레이아웃을 끄는 기준 (styles.css·헤더와 동일) */
export const MOBILE_LAYOUT_MEDIA = '(max-width: 820px)';

function subscribe(onStoreChange: () => void) {
  const mq = window.matchMedia(MOBILE_LAYOUT_MEDIA);
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getSnapshot() {
  return window.matchMedia(MOBILE_LAYOUT_MEDIA).matches;
}

function getServerSnapshot() {
  return false;
}

export function useIsMobileLayout(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
