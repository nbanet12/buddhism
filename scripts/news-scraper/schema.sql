-- Supabase SQL Editor에서 직접 실행 (server Flyway V2__scraped_news.sql 과 동일)

CREATE TABLE IF NOT EXISTS scraped_news_articles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source          VARCHAR(50)  NOT NULL DEFAULT 'bulkyoilbo',
    source_idxno    INTEGER      NOT NULL,
    url             TEXT         NOT NULL,
    canonical_url   TEXT,
    title           TEXT         NOT NULL,
    subheading      TEXT,
    description     TEXT,
    category_classification TEXT,
    category_section        TEXT,
    category_breadcrumb     TEXT,
    author_name     TEXT,
    author_email    TEXT,
    published_at    TIMESTAMPTZ,
    updated_at      TIMESTAMPTZ,
    comment_count   INTEGER,
    thumbnail_url   TEXT,
    body_html       TEXT,
    body_text       TEXT,
    body_text_length INTEGER,
    scraped_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    record_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_scraped_news_source_idxno UNIQUE (source, source_idxno)
);

CREATE INDEX IF NOT EXISTS idx_scraped_news_published_at
    ON scraped_news_articles (published_at DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_scraped_news_source
    ON scraped_news_articles (source);

CREATE TABLE IF NOT EXISTS scraped_news_images (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id      UUID NOT NULL REFERENCES scraped_news_articles (id) ON DELETE CASCADE,
    source          VARCHAR(50)  NOT NULL DEFAULT 'bulkyoilbo',
    source_idxno    INTEGER      NOT NULL,
    url             TEXT         NOT NULL,
    role            VARCHAR(20),
    photo_idxno     INTEGER,
    alt             TEXT,
    sort_order      INTEGER      NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scraped_news_images_article
    ON scraped_news_images (article_id);

CREATE INDEX IF NOT EXISTS idx_scraped_news_images_source_idxno
    ON scraped_news_images (source, source_idxno);
