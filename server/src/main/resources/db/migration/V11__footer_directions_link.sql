-- 푸터: 오시는 길 링크 추가 (모달 — 카카오맵)

UPDATE cms_documents
SET payload_json = payload_json::jsonb
    || '{"links":[{"label":"개인정보처리방침","path":"/privacy"},{"label":"이용약관","path":"/terms"},{"label":"오시는 길","path":null}]}'::jsonb,
    updated_at = NOW()
WHERE content_key = 'footer';

INSERT INTO cms_documents (content_key, payload_json, updated_at)
SELECT
  'footer',
  '{"nameEn":"Daehan Buddhist Orders Association","nameLine1":"대한불교","nameLine2":"종단총연합회","address":"경기도 안성시 일죽면 주래본죽로 315-17 (중부본회)","phone":"010-9015-9954 (기관지·문의) · 010-2365-9955 (사무총장)","email":"info@dboa.or.kr","registration":"비영리 사단법인 (문화체육관광부 소관)","foundedYear":"1984","legalStatus":"비영리 사단법인 (문화체육관광부 소관 종교법인)","abbr":"DBOA","links":[{"label":"개인정보처리방침","path":"/privacy"},{"label":"이용약관","path":"/terms"},{"label":"오시는 길","path":null}]}',
  NOW()
WHERE NOT EXISTS (SELECT 1 FROM cms_documents WHERE content_key = 'footer');
