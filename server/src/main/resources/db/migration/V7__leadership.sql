-- 조직 및 임원 (그룹·구성원·페이지 안내 문구)

CREATE TABLE IF NOT EXISTS leadership_groups (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_key   VARCHAR(40)  NOT NULL,
    title       VARCHAR(200) NOT NULL,
    source      VARCHAR(200),
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_leadership_groups_key UNIQUE (group_key)
);

CREATE TABLE IF NOT EXISTS leadership_members (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id    UUID         NOT NULL REFERENCES leadership_groups (id) ON DELETE CASCADE,
    role        VARCHAR(200) NOT NULL,
    name        VARCHAR(200) NOT NULL,
    note        TEXT,
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leadership_members_group_sort
    ON leadership_members (group_id, sort_order, created_at);

CREATE TABLE IF NOT EXISTS leadership_page_config (
    id          SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    disclaimer  TEXT         NOT NULL,
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 그룹 (탭)
INSERT INTO leadership_groups (id, group_key, title, source, sort_order) VALUES
    ('a1000001-0001-4000-8000-000000000001', 'legal',       '사단법인 이사회',       '불교일보 공고 (2025-05-28)', 1),
    ('a1000001-0001-4000-8000-000000000002', 'operations',  '사무국',               '불교일보 현항 (2025-04-01)', 2),
    ('a1000001-0001-4000-8000-000000000003', 'honorific',   '법왕청·연합 명예 직함', '불교일보 현항 (2025-04-01)', 3),
    ('a1000001-0001-4000-8000-000000000004', 'affiliates',  '산하·부설 단체',       '불교일보 현항 (2025-04-01)', 4)
ON CONFLICT (group_key) DO NOTHING;

INSERT INTO leadership_page_config (id, disclaimer) VALUES (
    1,
    '법인 이사회(사단법인)와 법왕청·연합 명예 직함은 별도 체계일 수 있습니다. 임원 변경·퇴임 등 공식 공고는 뉴스 메뉴에서 확인할 수 있습니다.'
)
ON CONFLICT (id) DO NOTHING;

-- 법인 이사회
INSERT INTO leadership_members (group_id, role, name, note, sort_order) VALUES
    ('a1000001-0001-4000-8000-000000000001', '이사장', '권대희', NULL, 1),
    ('a1000001-0001-4000-8000-000000000001', '이사',   '서진호', NULL, 2),
    ('a1000001-0001-4000-8000-000000000001', '이사',   '윤성애', NULL, 3),
    ('a1000001-0001-4000-8000-000000000001', '이사',   '유영준', '사무국장 겸임', 4),
    ('a1000001-0001-4000-8000-000000000001', '이사',   '최태정', NULL, 5);

-- 사무국
INSERT INTO leadership_members (group_id, role, name, note, sort_order) VALUES
    ('a1000001-0001-4000-8000-000000000002', '사무총장', '지장 스님', NULL, 1),
    ('a1000001-0001-4000-8000-000000000002', '사무국장', '유영준',   '이사 겸임', 2),
    ('a1000001-0001-4000-8000-000000000002', '실무의장', '동현 스님', NULL, 3),
    ('a1000001-0001-4000-8000-000000000002', '협력의장', '보현 김경아', NULL, 4);

-- 명예 직함
INSERT INTO leadership_members (group_id, role, name, note, sort_order) VALUES
    ('a1000001-0001-4000-8000-000000000003', '명예총재',     '만공 대종사', NULL, 1),
    ('a1000001-0001-4000-8000-000000000003', '총재',         '법장 대종사', NULL, 2),
    ('a1000001-0001-4000-8000-000000000003', '상임부총재',   '지일 대종사', NULL, 3),
    ('a1000001-0001-4000-8000-000000000003', '부총재',       '오심·정안 대종사', NULL, 4),
    ('a1000001-0001-4000-8000-000000000003', '명예회장',     '법일 대종사', NULL, 5),
    ('a1000001-0001-4000-8000-000000000003', '명예부회장',   '법현 대종사', NULL, 6),
    ('a1000001-0001-4000-8000-000000000003', '이사장 겸 회장', '법왕청장 태조 법천 대종사', NULL, 7),
    ('a1000001-0001-4000-8000-000000000003', '상임부회장',   '정치 대종사', NULL, 8),
    ('a1000001-0001-4000-8000-000000000003', '부회장',       '불광·조국·지승·양산·청산 대종사', NULL, 9);

-- 산하·부설 단체 (role=단체명, name=대표)
INSERT INTO leadership_members (group_id, role, name, note, sort_order) VALUES
    ('a1000001-0001-4000-8000-000000000004', '전통불교작법보존회',     '정안 대종사', NULL, 1),
    ('a1000001-0001-4000-8000-000000000004', '한국불교포교회',         '정치 대종사', NULL, 2),
    ('a1000001-0001-4000-8000-000000000004', '광부의 한소리 보존회',   '이희진', NULL, 3),
    ('a1000001-0001-4000-8000-000000000004', '전통불교문화예술보존회', '김도영', NULL, 4),
    ('a1000001-0001-4000-8000-000000000004', '대한불교염불예술종',     '김정안', NULL, 5),
    ('a1000001-0001-4000-8000-000000000004', '불교예술인협회',         '유영준', NULL, 6),
    ('a1000001-0001-4000-8000-000000000004', '대한불교문화예술협회',   '이춘섭', NULL, 7),
    ('a1000001-0001-4000-8000-000000000004', '한국불교전법포교단',     '김은종', NULL, 8),
    ('a1000001-0001-4000-8000-000000000004', '재단법인 한국불교태고원종', '김태진', NULL, 9),
    ('a1000001-0001-4000-8000-000000000004', '대한불교전통미술협회',   '여천 대종사', NULL, 10);
