export function SiteFooter() {
  const links = ['개인정보처리방침', '이용약관', '이메일무단수집거부', '오시는 길'];

  return (
    <footer className="site-footer">
      <div className="site-footer-brand">
        <span className="mono site-footer-en">Korean Buddhist Orders General Association</span>
        <h2 className="site-footer-title">
          <span className="site-footer-entity">대한불교</span>
          <span className="site-footer-org">종단총연합회</span>
        </h2>
      </div>

      <div className="site-footer-info">
        <div>
          <span className="mono">Office</span>
          <p>서울특별시 종로구 더미로 108, 대한불교종단총연합회 회관 3층</p>
          <p>대표전화 02-0000-0000 · 팩스 02-0000-0001 · 이메일 info@kboa.example</p>
        </div>
        <div>
          <span className="mono">Registration</span>
          <p>대표자 홍길동 · 고유번호 000-82-00000</p>
          <p>개인정보관리책임자 김담당 · 운영시간 평일 09:00-18:00 · Copyright 2026 KBOA. All rights reserved.</p>
        </div>
      </div>

      <nav className="site-footer-links" aria-label="푸터 링크">
        {links.map((link) => (
          <button key={link} type="button">
            {link}
          </button>
        ))}
      </nav>
    </footer>
  );
}
