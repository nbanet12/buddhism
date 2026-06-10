-- CMS: 게시판 확장, 일정, JSON 문서, 회원단체 선택 필드

ALTER TABLE admin_posts
    ADD COLUMN IF NOT EXISTS post_no INTEGER,
    ADD COLUMN IF NOT EXISTS author_name VARCHAR(80),
    ADD COLUMN IF NOT EXISTS display_date VARCHAR(20),
    ADD COLUMN IF NOT EXISTS view_count INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS pinned BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_admin_posts_category_post_no
    ON admin_posts (category, post_no DESC);

CREATE TABLE IF NOT EXISTS calendar_events (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_date  VARCHAR(20)  NOT NULL,
    title       VARCHAR(300) NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calendar_events_date ON calendar_events (event_date);

CREATE TABLE IF NOT EXISTS cms_documents (
    content_key  VARCHAR(40) PRIMARY KEY,
    payload_json TEXT         NOT NULL,
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

ALTER TABLE member_organizations
    ADD COLUMN IF NOT EXISTS phone VARCHAR(40),
    ADD COLUMN IF NOT EXISTS activities TEXT;
