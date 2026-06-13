CREATE TABLE IF NOT EXISTS training_inquiries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    applicant_name  VARCHAR(120) NOT NULL,
    phone           VARCHAR(30)  NOT NULL,
    email           VARCHAR(320),
    course_title    VARCHAR(200),
    message         TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_training_inquiries_created_at
    ON training_inquiries (created_at DESC);
