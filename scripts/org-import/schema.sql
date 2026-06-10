-- Supabase SQL Editor에서 실행 (server Flyway V3__member_organizations.sql 과 동일)

CREATE TABLE IF NOT EXISTS member_organizations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_no          INTEGER      NOT NULL,
    name            TEXT         NOT NULL,
    branch          VARCHAR(20)  NOT NULL,
    address         TEXT         NOT NULL,
    dharma_name     TEXT,
    legal_name      TEXT,
    representative  TEXT         NOT NULL,
    title           TEXT,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_member_organizations_org_no UNIQUE (org_no)
);

CREATE INDEX IF NOT EXISTS idx_member_organizations_branch
    ON member_organizations (branch);

CREATE INDEX IF NOT EXISTS idx_member_organizations_name
    ON member_organizations (name);
