-- 푸터 CMS 기본값 (cms_documents)
-- V4 미적용 DB(Supabase 수동 실행 등)에서도 동작하도록 테이블 보장

CREATE TABLE IF NOT EXISTS cms_documents (
    content_key  VARCHAR(40) PRIMARY KEY,
    payload_json TEXT         NOT NULL,
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

INSERT INTO cms_documents (content_key, payload_json, updated_at)
VALUES (
  'footer',
  '{"nameEn":"Daehan Buddhist Orders Association","nameLine1":"대한불교","nameLine2":"종단총연합회","address":"경기도 안성시 일죽면 주래본죽로 315-17 (중부본회)","phone":"010-9015-9954 (기관지·문의) · 010-2365-9955 (사무총장)","email":"info@dboa.or.kr","registration":"비영리 사단법인 (문화체육관광부 소관)","foundedYear":"1984","legalStatus":"비영리 사단법인 (문화체육관광부 소관 종교법인)","abbr":"DBOA","links":[{"label":"개인정보처리방침","path":"/privacy"},{"label":"이용약관","path":"/terms"}]}',
  NOW()
)
ON CONFLICT (content_key) DO NOTHING;
