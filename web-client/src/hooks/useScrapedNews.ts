import { useEffect, useState } from 'react';
import {
  fetchScrapedNewsArticle,
  fetchScrapedNewsList,
  PRESS_PAGE_SIZE,
  type ScrapedNewsDetail,
  type ScrapedNewsListResult,
} from '../lib/scraped-news';

const EMPTY_LIST: ScrapedNewsListResult = {
  items: [],
  page: 1,
  size: PRESS_PAGE_SIZE,
  total: 0,
};

export function useScrapedNewsList(page: number, query: string) {
  const [data, setData] = useState<ScrapedNewsListResult>(EMPTY_LIST);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchScrapedNewsList(page, PRESS_PAGE_SIZE, query)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setData(EMPTY_LIST);
          setError(e instanceof Error ? e.message : '뉴스를 불러오지 못했습니다.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, query]);

  return { data, loading, error };
}

export function useScrapedNewsArticle(displayNo: number) {
  const [article, setArticle] = useState<ScrapedNewsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setMissing(false);
    setArticle(null);

    fetchScrapedNewsArticle(displayNo)
      .then((row) => {
        if (!cancelled) setArticle(row);
      })
      .catch(() => {
        if (!cancelled) setMissing(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [displayNo]);

  return { article, loading, missing };
}
