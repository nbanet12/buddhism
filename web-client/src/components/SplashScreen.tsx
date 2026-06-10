import { useEffect } from 'react';
import gongImg from '../assets/image/gong.png';

export const SPLASH_SESSION_KEY = 'interactive.splash.v1';

const SPLASH_MS = 3400;

export function hasSeenSplash(): boolean {
  try {
    return sessionStorage.getItem(SPLASH_SESSION_KEY) === '1';
  } catch {
    return true;
  }
}

export function markSplashSeen(): void {
  try {
    sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
  } catch {
    /* ignore */
  }
}

export function SplashScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    markSplashSeen();
    const timer = window.setTimeout(onDone, SPLASH_MS);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="splash-screen" role="presentation" aria-hidden="true">
      <img className="splash-screen__img" src={gongImg} alt="" decoding="async" />
    </div>
  );
}
