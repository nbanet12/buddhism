import type { ConceptNavId } from '../data/concept';

export function LoginPage({ onNavigate }: { onNavigate: (page: ConceptNavId) => void }) {
  return (
    <main className="concept-subpage auth-page">
      <div className="auth-column">
        <section className="concept-sub-hero auth-hero">
          <span className="mono">member access</span>
          <h1>로그인</h1>
          <p>연합회 웹 서비스 계정으로 로그인합니다. 아래는 UI 예시이며 실제 인증은 연동 후 적용됩니다.</p>
        </section>

        <div className="auth-panel">
          <form className="auth-form" onSubmit={(e) => e.preventDefault()} aria-label="로그인">
            <label>
              이메일
              <input type="email" name="email" autoComplete="username" placeholder="name@example.com" />
            </label>
            <label>
              비밀번호
              <input type="password" name="password" autoComplete="current-password" placeholder="비밀번호" />
            </label>
            <button type="submit" className="auth-submit">
              로그인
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

export function SignupPage({ onNavigate }: { onNavigate: (page: ConceptNavId) => void }) {
  return (
    <main className="concept-subpage auth-page">
      <div className="auth-column">
        <section className="concept-sub-hero auth-hero">
          <span className="mono">register</span>
          <h1>회원가입</h1>
          <p>회원 정보를 입력하는 예시 화면입니다. 제출 시 서버로 전송되지 않습니다.</p>
        </section>

        <div className="auth-panel">
          <form className="auth-form" onSubmit={(e) => e.preventDefault()} aria-label="회원가입">
            <label>
              이름
              <input type="text" name="name" autoComplete="name" placeholder="홍길동" />
            </label>
            <label>
              이메일
              <input type="email" name="email" autoComplete="email" placeholder="name@example.com" />
            </label>
            <label>
              비밀번호
              <input type="password" name="password" autoComplete="new-password" placeholder="8자 이상" />
            </label>
            <label>
              비밀번호 확인
              <input type="password" name="password2" autoComplete="new-password" placeholder="비밀번호 재입력" />
            </label>
            <button type="submit" className="auth-submit">
              가입하기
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
