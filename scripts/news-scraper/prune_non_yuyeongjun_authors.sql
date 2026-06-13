-- Supabase SQL Editor에서 실행
-- 작성자에 '유영준'이 없는 스크랩 뉴스 삭제 (유영준 명예기자 등 '유영준' 포함 시 유지)

-- 삭제 전 확인 (선택)
-- SELECT COUNT(*) AS delete_count
-- FROM scraped_news_articles
-- WHERE author_name IS NULL OR author_name NOT LIKE '%유영준%';

-- SELECT author_name, COUNT(*) AS n
-- FROM scraped_news_articles
-- GROUP BY author_name
-- ORDER BY n DESC;

DELETE FROM scraped_news_articles
WHERE author_name IS NULL
   OR author_name NOT LIKE '%유영준%';
