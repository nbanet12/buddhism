-- 작성자에 '유영준'이 포함되지 않은 스크랩 뉴스 삭제
-- (예: '유영준', '유영준 명예기자' 유지 / 그 외·NULL 삭제)
-- scraped_news_images 는 article_id FK ON DELETE CASCADE 로 함께 삭제됨

DELETE FROM scraped_news_articles
WHERE author_name IS NULL
   OR author_name NOT LIKE '%유영준%';
