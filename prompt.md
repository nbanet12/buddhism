https://www.bulkyoilbo.co.kr/news/articleView.html?idxno=8028


https://www.bulkyoilbo.co.kr/news/articleView.html?idxno=21136


https://www.bulkyoilbo.co.kr/news/articleView.html?idxno=22044


위 기사들을 스크랩 → JSON + MD 정리 완료

- JSON: `data/scraped/bulkyoilbo/articles/{idxno}.json`
- MD: `data/scraped/bulkyoilbo/md/{idxno}.md`
- 목록: `data/scraped/bulkyoilbo/md/index.md`

```bash
# 스크랩
cd scripts/news-scraper && python3 scrape.py batch --idxnos 8028,21136,22044

# MD 변환 (prompt.md URL 자동 추출)
python3 to_md.py --from-prompt ../../prompt.md
```