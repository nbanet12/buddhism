export function SupportPage() {
  return (
    <main className="support-page">
      <div className="support-back-space" aria-hidden="true" />

      <section className="support-hero">
        <span className="mono">후원과 협찬 안내</span>
        <h1>
          함께하는 관심이<br />
          공동사업의 <em>힘</em>이 됩니다.
        </h1>
        <p>
          후원과 협찬은 대한불교종단총연합회의 문화 교류, 공동 행사, 사회공헌,
          다음 세대와의 소통 사업에 사용됩니다. 연합회는 사업 취지와 사용처를 명확히 안내하며
          참여자의 뜻이 한국불교의 공공성으로 이어지도록 함께합니다.
        </p>
      </section>

      <section className="support-grid">
        <article>
          <span className="mono">01</span>
          <h2>참여 분야 선택</h2>
          <p>문화 교류, 공동 행사, 사회공헌, 교육 포교 중 함께할 분야를 선택합니다.</p>
        </article>
        <article>
          <span className="mono">02</span>
          <h2>후원 방식 협의</h2>
          <p>정기 후원, 행사 협찬, 물품 후원 등 가능한 방식으로 참여할 수 있습니다.</p>
        </article>
        <article>
          <span className="mono">03</span>
          <h2>사무국 안내</h2>
          <p>담당자가 확인 후 사업 취지, 진행 일정, 증빙 발급 절차를 안내드립니다.</p>
        </article>
      </section>

      <form className="support-form">
        <label>
          성명
          <input type="text" placeholder="홍길동" />
        </label>
        <label>
          연락처
          <input type="tel" placeholder="010-0000-0000" />
        </label>
        <label>
          후원 분야
          <select defaultValue="문화 교류">
            <option>문화 교류</option>
            <option>공동 행사</option>
            <option>사회공헌</option>
            <option>교육 포교</option>
          </select>
        </label>
        <label>
          참여 방식
          <select defaultValue="30000">
            <option value="regular">정기 후원</option>
            <option value="event">행사 협찬</option>
            <option value="goods">물품 후원</option>
            <option value="consult">별도 협의</option>
          </select>
        </label>
        <button type="button">후원 신청하기</button>
      </form>
    </main>
  );
}
