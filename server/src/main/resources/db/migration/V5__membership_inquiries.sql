CREATE TABLE IF NOT EXISTS membership_inquiries (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_name   VARCHAR(200) NOT NULL,
    representative_name VARCHAR(120) NOT NULL,
    dharma_name         VARCHAR(120),
    phone               VARCHAR(30)  NOT NULL,
    email               VARCHAR(320),
    branch              VARCHAR(40),
    address             VARCHAR(500),
    message             TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_membership_inquiries_created_at
    ON membership_inquiries (created_at DESC);
