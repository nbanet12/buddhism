import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MembershipJoinInquiryModal } from '../components/MembershipJoinInquiryModal';
import {
  MEMBERSHIP_ACTIVITIES,
  MEMBERSHIP_CONTACT,
  MEMBERSHIP_COUNT_NOTE,
  MEMBERSHIP_CREDENTIALS,
  MEMBERSHIP_PROCEDURE,
  MEMBERSHIP_PURPOSE,
  MEMBERSHIP_TITLES,
} from '../data/membership';

export function MembershipJoinPage() {
  const [inquiryOpen, setInquiryOpen] = useState(false);

  return (
    <main className="join-page">
      <section className="join-hero">
        <div className="join-hero-copy">
          <h1>
            회원 종단 <em>가입 안내</em>
          </h1>
          <p>
            연합회는 종단 간 화합과 공동 의제를 위해 회원 종단·단체의 참여를 기다립니다. 가입 취지와 절차,
            직함 제도, 문의 방법을 한곳에 모았습니다.
          </p>
        </div>
      </section>

      <section className="join-purpose" aria-labelledby="join-purpose-title">
        <h2 id="join-purpose-title">{MEMBERSHIP_PURPOSE.title}</h2>
        <p>{MEMBERSHIP_PURPOSE.body}</p>
      </section>

      <section className="join-section" aria-labelledby="join-activities-title">
        <div className="join-section-head">
          <h2 id="join-activities-title">연합회가 하는 일</h2>
          <p>회원 종단·단체는 아래 활동을 함께합니다.</p>
        </div>
        <div className="join-grid">
          {MEMBERSHIP_ACTIVITIES.map((item) => (
            <article key={item.n}>
              <span className="join-step-n">{item.n}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="join-section" aria-labelledby="join-procedure-title">
        <div className="join-section-head">
          <h2 id="join-procedure-title">가입 절차</h2>
          <p>입회신청서 작성부터 등록 확인까지 세 단계로 진행됩니다.</p>
        </div>
        <div className="join-grid">
          {MEMBERSHIP_PROCEDURE.map((item) => (
            <article key={item.n}>
              <span className="join-step-n">{item.n}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="join-detail" aria-label="직함 제도와 회원 증서">
        <article className="join-detail-card">
          <h2>회원 직함 제도</h2>
          <p>회원 종단의 지도자께는 아래 직함 제도가 마련되어 있습니다.</p>
          <ul className="join-titles">
            {MEMBERSHIP_TITLES.map((t) => (
              <li key={t.role}>
                <strong>{t.role}</strong>
                <span>{t.eligible}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="join-detail-card">
          <h2>{MEMBERSHIP_CREDENTIALS.title}</h2>
          <p>{MEMBERSHIP_CREDENTIALS.body}</p>
        </article>
        <article className="join-detail-card">
          <h2>회원단체 수 안내</h2>
          <p>{MEMBERSHIP_COUNT_NOTE.body}</p>
          <Link className="join-detail-link" to="/members">
            회원단체 현황 보기
          </Link>
        </article>
      </section>

      <section className="join-contact" aria-labelledby="join-contact-title">
        <div className="join-contact-copy">
          <h2 id="join-contact-title">{MEMBERSHIP_CONTACT.title}</h2>
          <p>{MEMBERSHIP_CONTACT.body}</p>
          <p className="join-contact-office">
            <strong>{MEMBERSHIP_CONTACT.office.name}</strong>
            <span>{MEMBERSHIP_CONTACT.office.address}</span>
          </p>
        </div>
        <div className="join-contact-actions">
          <button type="button" className="join-cta" onClick={() => setInquiryOpen(true)}>
            가입 문의하기
          </button>
          <Link className="join-cta join-cta--ghost" to="/support">
            후원·협찬 안내
          </Link>
        </div>
      </section>

      <MembershipJoinInquiryModal open={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </main>
  );
}
