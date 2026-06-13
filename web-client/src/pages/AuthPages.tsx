import { useState } from 'react';
import type { ConceptNavId } from '../data/concept';
import { clearSession, loginAdmin, loginUser, saveSession, signUp } from '../lib/auth';

const LOGIN_POINTS = [
  '소식과 행사 안내를 가장 먼저 받아보실 수 있습니다.',
  '후원·가입 신청 시 입력 정보가 자동으로 채워집니다.',
] as const;

const SIGNUP_POINTS = [
  '한 번의 가입으로 소식과 활동에 함께하실 수 있습니다.',
  '입력하신 정보는 안내 목적 외에 사용되지 않습니다.',
  '가입 후 언제든 정보를 수정하실 수 있습니다.',
] as const;

function PasswordField({
  label,
  name,
  autoComplete,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  name: string;
  autoComplete: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label>
      {label}
      <span className="auth-field">
        <input
          type={visible ? 'text' : 'password'}
          name={name}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(ev) => onChange(ev.target.value)}
          required
        />
        <button
          type="button"
          className="auth-field-toggle"
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? '숨김' : '표시'}
        </button>
      </span>
    </label>
  );
}

export function LoginPage({
  onNavigate,
  onLoggedIn,
}: {
  onNavigate: (page: ConceptNavId) => void;
  onLoggedIn?: () => void;
}) {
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
      const trimmedEmail = email.trim();
      try {
        const res = await loginUser(trimmedEmail, password);
        saveSession(res);
        onLoggedIn?.();
        return;
      } catch (userErr) {
        try {
          const res = await loginAdmin(trimmedEmail, password);
          saveSession(res);
          onLoggedIn?.();
          return;
        } catch {
          throw userErr;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <section className="auth-hero">
          <span className="mono">sign in</span>
          <h1 className="auth-hero-title">
            <span className="auth-hero-line">대한불교</span>
            <span className="auth-hero-line">
              <em>종단총연합회</em>
            </span>
          </h1>
          <p>이메일과 비밀번호로 로그인해 주세요.</p>
          <ul className="auth-points">
            {LOGIN_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>

        <section className="auth-form-wrap" aria-label="로그인">
          {error ? (
            <p className="auth-feedback auth-feedback--error" role="alert">
              {error}
            </p>
          ) : null}

          <form className="auth-form" onSubmit={submit}>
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
            <PasswordField
              label="비밀번호"
              name="password"
              autoComplete="current-password"
              placeholder="비밀번호"
              value={password}
              onChange={setPassword}
            />
            <div className="auth-form-actions">
              <button type="submit" className="auth-submit" disabled={busy}>
                {busy ? '확인 중…' : '로그인'}
              </button>
            </div>
          </form>

          <footer className="auth-switch">
            <span>아직 계정이 없으신가요?</span>
            <button type="button" className="auth-link-btn" onClick={() => onNavigate('signup')}>
              가입하기
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
}

export function SignupPage({
  onNavigate,
  onLoggedIn,
}: {
  onNavigate: (page: ConceptNavId) => void;
  onLoggedIn?: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [marketingAgreed, setMarketingAgreed] = useState(false);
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
    if (password.length < 8) {
      setError('비밀번호는 8자 이상으로 설정해 주세요.');
      return;
    }
    if (!termsAgreed) {
      setError('이용약관에 동의해 주세요.');
      return;
    }
    if (!privacyAgreed) {
      setError('개인정보 처리방침에 동의해 주세요.');
      return;
    }
    setBusy(true);
    try {
      clearSession();
      await signUp(email.trim(), password, name.trim() || undefined, marketingAgreed);
      try {
        const res = await loginUser(email.trim(), password);
        saveSession(res);
        onLoggedIn?.();
        return;
      } catch {
        setInfo('가입이 완료되었습니다. 이메일 인증이 필요한 경우 안내 메일을 확인한 뒤 로그인해 주세요.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '가입에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <section className="auth-hero">
          <span className="mono">join us</span>
          <h1 className="auth-hero-title">
            <span className="auth-hero-line">대한불교</span>
            <span className="auth-hero-line">
              <em>종단총연합회</em>
            </span>
          </h1>
          <p>아래 양식을 작성해 주시면 가입이 완료됩니다.</p>
          <ul className="auth-points">
            {SIGNUP_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>

        <section className="auth-form-wrap" aria-label="가입">
          {error ? (
            <p className="auth-feedback auth-feedback--error" role="alert">
              {error}
            </p>
          ) : null}
          {info ? (
            <p className="auth-feedback auth-feedback--info" role="status">
              {info}
            </p>
          ) : null}

          <form className="auth-form auth-form--signup" onSubmit={submit}>
            <label>
              이름
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="홍길동"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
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
            <PasswordField
              label="비밀번호"
              name="password"
              autoComplete="new-password"
              placeholder="8자 이상"
              value={password}
              onChange={setPassword}
            />
            <PasswordField
              label="비밀번호 확인"
              name="password2"
              autoComplete="new-password"
              placeholder="비밀번호 재입력"
              value={password2}
              onChange={setPassword2}
            />
            <div className="auth-consents">
              <label className="auth-consent">
                <input
                  type="checkbox"
                  name="termsAgreed"
                  checked={termsAgreed}
                  onChange={(e) => setTermsAgreed(e.target.checked)}
                />
                <span className="auth-consent-label">
                  이용약관{' '}
                  <a
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="auth-consent-view"
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    (보기)
                  </a>
                </span>
                <span className="auth-consent-badge">(필수)</span>
              </label>
              <label className="auth-consent">
                <input
                  type="checkbox"
                  name="privacyAgreed"
                  checked={privacyAgreed}
                  onChange={(e) => setPrivacyAgreed(e.target.checked)}
                />
                <span className="auth-consent-label">
                  개인정보 처리방침{' '}
                  <a
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="auth-consent-view"
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    (보기)
                  </a>
                </span>
                <span className="auth-consent-badge">(필수)</span>
              </label>
              <label className="auth-consent">
                <input
                  type="checkbox"
                  name="marketingAgreed"
                  checked={marketingAgreed}
                  onChange={(e) => setMarketingAgreed(e.target.checked)}
                />
                <span className="auth-consent-label">소식·행사 안내 등 마케팅 정보 수신에 동의합니다.</span>
                <span className="auth-consent-badge auth-consent-badge--optional">(선택)</span>
              </label>
            </div>
            <div className="auth-form-actions">
              <button type="submit" className="auth-submit" disabled={busy || !termsAgreed || !privacyAgreed}>
                {busy ? '가입 처리 중…' : '가입하기'}
              </button>
            </div>
          </form>

          <footer className="auth-switch">
            <span>이미 계정이 있으신가요?</span>
            <button type="button" className="auth-link-btn" onClick={() => onNavigate('login')}>
              로그인
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
}
