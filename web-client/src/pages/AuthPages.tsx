import { useState } from 'react';
import type { ConceptNavId } from '../data/concept';
import { clearSession, loginAdmin, loginUser, saveSession, signUp } from '../lib/auth';

type LoginMode = 'user' | 'admin';

export function LoginPage({
  onNavigate,
  onLoggedIn,
}: {
  onNavigate: (page: ConceptNavId) => void;
  onLoggedIn?: () => void;
}) {
  const [mode, setMode] = useState<LoginMode>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      clearSession();
      const res = mode === 'admin' ? await loginAdmin(email.trim(), password) : await loginUser(email.trim(), password);
      saveSession(res);
      onLoggedIn?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="concept-subpage auth-page">
      <div className="auth-column">
        <section className="concept-sub-hero auth-hero">
          <span className="mono">member access</span>
          <h1>로그인</h1>
          <p>
            서버 <code className="mono">/api/auth/login</code> 또는 관리자용 <code className="mono">/api/auth/admin/login</code>에 연결됩니다.
            기본 시드 계정이 있으면 이메일 <strong>admin@interactive.local</strong> (표시명 admin, 비밀번호는 서버{' '}
            <code className="mono">SEED_ADMIN_PASSWORD</code>, 기본 6자리)입니다.
          </p>
        </section>

        <div className="auth-panel">
          <div className="auth-mode" role="tablist" aria-label="로그인 유형">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'user'}
              className={mode === 'user' ? 'auth-mode-btn active' : 'auth-mode-btn'}
              onClick={() => setMode('user')}
            >
              일반
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'admin'}
              className={mode === 'admin' ? 'auth-mode-btn active' : 'auth-mode-btn'}
              onClick={() => setMode('admin')}
            >
              관리자
            </button>
          </div>

          {error ? (
            <p className="auth-error" role="alert">
              {error}
            </p>
          ) : null}

          <form className="auth-form" onSubmit={submit} aria-label="로그인">
            <label>
              이메일
              <input
                type="email"
                name="email"
                autoComplete="username"
                placeholder="name@example.com"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                required
              />
            </label>
            <label>
              비밀번호
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="비밀번호"
                value={password}
                onChange={(ev) => setPassword(ev.target.value)}
                required
              />
            </label>
            <button type="submit" className="auth-submit" disabled={busy}>
              {busy ? '처리 중…' : mode === 'admin' ? '관리자 로그인' : '로그인'}
            </button>
          </form>
          <div className="auth-alt">
            <span className="auth-alt-label">아직 계정이 없으신가요?</span>
            <button type="button" className="auth-secondary-btn" onClick={() => onNavigate('signup')}>
              회원가입
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export function SignupPage({
  onNavigate,
}: {
  onNavigate: (page: ConceptNavId) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (password !== password2) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }
    setBusy(true);
    try {
      await signUp(email.trim(), password);
      setInfo('가입 요청이 처리되었습니다. 이메일 인증이 필요한 경우 안내를 확인한 뒤 로그인하세요.');
    } catch (err) {
      setError(err instanceof Error ? err.message : '회원가입에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="concept-subpage auth-page">
      <div className="auth-column">
        <section className="concept-sub-hero auth-hero">
          <span className="mono">register</span>
          <h1>회원가입</h1>
          <p>서버 <code className="mono">POST /api/auth/signup</code>으로 전송됩니다. 표시 이름은 현재 서버 스키마에 저장되지 않습니다.</p>
        </section>

        <div className="auth-panel">
          {error ? (
            <p className="auth-error" role="alert">
              {error}
            </p>
          ) : null}
          {info ? (
            <p className="auth-info" role="status">
              {info}
            </p>
          ) : null}

          <form className="auth-form" onSubmit={submit} aria-label="회원가입">
            <label>
              이름
              <input type="text" name="name" autoComplete="name" placeholder="홍길동" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              이메일
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              비밀번호
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                placeholder="8자 이상"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <label>
              비밀번호 확인
              <input
                type="password"
                name="password2"
                autoComplete="new-password"
                placeholder="비밀번호 재입력"
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                required
              />
            </label>
            <button type="submit" className="auth-submit" disabled={busy}>
              {busy ? '처리 중…' : '가입하기'}
            </button>
          </form>
          <div className="auth-alt">
            <span className="auth-alt-label">이미 계정이 있으신가요?</span>
            <button type="button" className="auth-secondary-btn" onClick={() => onNavigate('login')}>
              로그인
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
