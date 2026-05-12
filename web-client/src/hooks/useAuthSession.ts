import { useEffect, useState } from 'react';
import { AUTH_CHANGE_EVENT, readAuthEmail, readAuthRole } from '../lib/auth';

export function useAuthSession(): { email: string | null; role: string | null } {
  const read = () => ({ email: readAuthEmail(), role: readAuthRole() });
  const [state, setState] = useState(read);

  useEffect(() => {
    const onChange = () => setState(read());
    window.addEventListener(AUTH_CHANGE_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  return state;
}
