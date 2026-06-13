import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { DBOA_MEMBERSHIP_JOIN } from '../data/dboa';
import { useFormUserDefaults } from '../hooks/useFormUserDefaults';
import { postJson } from '../lib/auth';

const SUPPORT_STEPS = [
  {
    n: '01',
    title: '참여 분야 선택',
    body: '문화 교류, 공동 행사, 사회공헌, 교육 포교 중 함께할 분야를 선택합니다.',
  },
  {
    n: '02',
    title: '후원 방식 협의',
    body: '정기 후원, 행사 협찬, 물품 후원 등 가능한 방식으로 참여할 수 있습니다.',
  },
  {
    n: '03',
    title: '사무국 안내',
    body: '담당자가 확인 후 사업 취지, 진행 일정, 증빙 발급 절차를 안내드립니다.',
  },
] as const;

export function SupportPage() {
  const userDefaults = useFormUserDefaults();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [field, setField] = useState('문화 교류');
  const [method, setMethod] = useState('regular');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (prefilled || (!userDefaults.name && !userDefaults.email && !userDefaults.phone)) return;
    if (userDefaults.name) setName(userDefaults.name);
    if (userDefaults.email) setEmail(userDefaults.email);
    if (userDefaults.phone) setPhone(userDefaults.phone);
    setPrefilled(true);
  }, [userDefaults, prefilled]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setStatus('error');
      setError('성명과 연락처를 입력해 주세요.');
      return;
    }
    setStatus('loading');
    setError('');
    const contact = [name.trim(), phone.trim(), email.trim()].filter(Boolean).join(' / ');
    try {
      await postJson('/api/donations', {
        currency: 'KRW',
        method,
        note: `[${field}] ${contact}`,
      });
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : '신청에 실패했습니다.');
    }
  };

  return (
    <main className="support-page">
      <section className="support-hero">
        <div className="support-hero-copy">
          <h1>
            함께하는 관심이<br />
            공동사업의 <em>힘</em>이 됩니다.
          </h1>
          <p>
            후원과 협찬은 대한불교종단총연합회의 문화 교류, 공동 행사, 사회공헌, 다음 세대와의 소통 사업에
            사용됩니다. 연합회는 사업 취지와 사용처를 명확히 안내하며 참여자의 뜻이 한국불교의 공공성으로
            이어지도록 함께합니다.
          </p>
        </div>
      </section>

      <section className="support-grid" aria-label="후원 절차">
        {SUPPORT_STEPS.map((step) => (
          <article key={step.n}>
            <span className="support-step-n">{step.n}</span>
            <h2>{step.title}</h2>
            <p>{step.body}</p>
          </article>
        ))}
      </section>

      <section className="support-apply" aria-labelledby="support-apply-title">
        <header className="support-apply-head">
          <h2 id="support-apply-title">후원 신청</h2>
          <p>아래 양식을 작성해 주시면 사무국에서 확인 후 연락드립니다.</p>
        </header>

        <form className="support-form" onSubmit={onSubmit}>
          <label>
            성명
            <input
              type="text"
              placeholder="홍길동"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </label>
          <label>
            연락처
            <input
              type="tel"
              placeholder="010-0000-0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              autoComplete="tel"
            />
          </label>
          <label>
            이메일
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <label>
            후원 분야
            <select value={field} onChange={(e) => setField(e.target.value)}>
              <option>문화 교류</option>
              <option>공동 행사</option>
              <option>사회공헌</option>
              <option>교육 포교</option>
            </select>
          </label>
          <label>
            참여 방식
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="regular">정기 후원</option>
              <option value="event">행사 협찬</option>
              <option value="goods">물품 후원</option>
              <option value="consult">별도 협의</option>
            </select>
          </label>

          <div className="support-form-actions">
            {status === 'done' ? (
              <p className="support-form-feedback" role="status">
                후원 신청이 접수되었습니다. 사무국에서 확인 후 안내드리겠습니다.
              </p>
            ) : null}
            {status === 'error' ? (
              <p className="support-form-feedback support-form-feedback--error" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" disabled={status === 'loading'}>
              {status === 'loading' ? '신청 중…' : '후원 신청하기'}
            </button>
          </div>
        </form>
      </section>

      <section className="support-membership" aria-labelledby="support-membership-title">
        <div className="support-membership-copy">
          <h2 id="support-membership-title">{DBOA_MEMBERSHIP_JOIN.title}</h2>
          <p className="support-membership-lead">{DBOA_MEMBERSHIP_JOIN.lead}</p>
        </div>
        <ol className="support-membership-steps">
          {DBOA_MEMBERSHIP_JOIN.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <Link className="support-membership-link" to="/join">
          가입 안내 자세히 보기
        </Link>
      </section>
    </main>
  );
}
