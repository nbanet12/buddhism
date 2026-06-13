import { useEffect, useState } from 'react';
import { AUTH_CHANGE_EVENT, getJson, isLoggedIn, readAuthEmail } from '../lib/auth';

export type FormUserDefaults = {
  name: string;
  email: string;
  phone: string;
};

type MeResponse = {
  authenticated?: boolean;
  email?: string | null;
  displayName?: string | null;
};

const EMPTY: FormUserDefaults = { name: '', email: '', phone: '' };

/** 로그인 시 프로필·JWT 기반으로 폼 기본값을 채웁니다. */
export function useFormUserDefaults(): FormUserDefaults {
  const [defaults, setDefaults] = useState<FormUserDefaults>(EMPTY);

  useEffect(() => {
    const load = async () => {
      if (!isLoggedIn()) {
        setDefaults(EMPTY);
        return;
      }
      try {
        const me = await getJson<MeResponse>('/api/auth/me');
        if (me.authenticated) {
          setDefaults({
            name: (me.displayName ?? '').trim(),
            email: (me.email ?? readAuthEmail() ?? '').trim(),
            phone: '',
          });
          return;
        }
      } catch {
        /* ignore — 로컬 이메일만 사용 */
      }
      setDefaults({
        name: '',
        email: (readAuthEmail() ?? '').trim(),
        phone: '',
      });
    };

    void load();

    const onChange = () => void load();
    window.addEventListener(AUTH_CHANGE_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  return defaults;
}
