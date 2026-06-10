"""불교일보(bulkyoilbo.co.kr) 기사 HTML 파서."""

from __future__ import annotations

import html
import re
from datetime import datetime, timezone
from typing import Any
from urllib.parse import quote, urlencode, urljoin

import requests
from bs4 import BeautifulSoup, Tag

BASE_URL = "https://www.bulkyoilbo.co.kr"
USER_AGENT = "Mozilla/5.0 (compatible; DBOA-news-scraper/1.0)"
LIST_PER_PAGE = 20


def _meta(soup: BeautifulSoup, key: str, attr: str = "property") -> str | None:
    tag = soup.find("meta", attrs={attr: key})
    if tag and tag.get("content"):
        return str(tag["content"]).strip()
    return None


def _abs_url(src: str | None) -> str | None:
    if not src:
        return None
    src = src.strip()
    if src.startswith("//"):
        return "https:" + src
    if src.startswith("http"):
        return src
    return urljoin(BASE_URL, src)


def _parse_ko_datetime(text: str) -> str | None:
    """'입력 2024.02.19 13:03' → ISO8601."""
    m = re.search(r"(\d{4})\.(\d{2})\.(\d{2})\s+(\d{2}):(\d{2})", text)
    if not m:
        return None
    y, mo, d, h, mi = map(int, m.groups())
    return datetime(y, mo, d, h, mi, tzinfo=timezone.utc).isoformat().replace("+00:00", "+09:00")


def _html_to_text(element: Tag | None) -> str:
    if not element:
        return ""
    clone = BeautifulSoup(str(element), "html.parser")
    for br in clone.find_all("br"):
        br.replace_with("\n")
    for p in clone.find_all("p"):
        p.append("\n")
    text = clone.get_text("\n")
    text = html.unescape(text)
    lines = [ln.strip() for ln in text.splitlines()]
    return "\n".join(ln for ln in lines if ln)


def parse_article_html(page_html: str, idxno: int, source_url: str | None = None) -> dict[str, Any]:
    soup = BeautifulSoup(page_html, "html.parser")
    url = source_url or f"{BASE_URL}/news/articleView.html?idxno={idxno}"

    heading_el = soup.select_one("#article-view .heading, h1.heading")
    title = heading_el.get_text(strip=True) if heading_el else (_meta(soup, "og:title") or _meta(soup, "title", "name") or "")

    subheading_el = soup.select_one("#article-view .subheading")
    subheading = subheading_el.get_text(strip=True) if subheading_el else None

    classification = _meta(soup, "Classification", "name")
    category_section = None
    if classification:
        parts = [p.strip() for p in classification.split(">")]
        category_section = parts[-1] if parts else None

    breadcrumb_link = soup.select_one(".article-info-label a")
    breadcrumb = breadcrumb_link.get_text(strip=True).strip("[]") if breadcrumb_link else category_section

    writer_name_el = soup.select_one("#article-view .writer .name")
    writer_email_el = soup.select_one("#article-view .writer .email")
    author_name = writer_name_el.get_text(strip=True) if writer_name_el else (_meta(soup, "author", "name") or "SBC불교일보")
    author_email = writer_email_el.get("href", "").replace("mailto:", "") if writer_email_el else None

    published_at = _meta(soup, "article:published_time")
    updated_at = None
    for li in soup.select(".article-info-label li"):
        t = li.get_text(" ", strip=True)
        if t.startswith("수정"):
            updated_at = _parse_ko_datetime(t)
        elif t.startswith("입력") and not published_at:
            published_at = _parse_ko_datetime(t)

    body_el = soup.select_one("#article-view-content-div")
    body_html = str(body_el) if body_el else ""
    body_text = _html_to_text(body_el)

    images: list[dict[str, Any]] = []
    seen_urls: set[str] = set()

    def add_image(url: str | None, role: str, photo_idxno: int | None = None, alt: str = ""):
        abs_url = _abs_url(url)
        if not abs_url or abs_url in seen_urls:
            return
        seen_urls.add(abs_url)
        images.append({"url": abs_url, "role": role, "photo_idxno": photo_idxno, "alt": alt})

    og_image = _meta(soup, "og:image")
    add_image(og_image, "thumbnail")

    if body_el:
        for fig in body_el.select("figure[data-type='photo'], figure.photo-layout"):
            img = fig.find("img")
            if not img:
                continue
            photo_idxno = None
            if fig.get("data-idxno"):
                try:
                    photo_idxno = int(fig["data-idxno"])
                except ValueError:
                    pass
            add_image(img.get("src"), "body", photo_idxno, img.get("alt", ""))

        for img in body_el.find_all("img"):
            add_image(img.get("src"), "body", alt=img.get("alt", ""))

    description = _meta(soup, "og:description") or _meta(soup, "description", "name")

    return {
        "source": "bulkyoilbo",
        "idxno": idxno,
        "url": url,
        "canonical_url": soup.find("link", rel="canonical").get("href") if soup.find("link", rel="canonical") else url,
        "title": title,
        "subheading": subheading,
        "description": description,
        "category": {
            "classification": classification,
            "section": category_section,
            "breadcrumb": breadcrumb,
        },
        "author": {
            "name": author_name,
            "email": author_email,
        },
        "published_at": published_at,
        "updated_at": updated_at,
        "comment_count": _extract_comment_count(soup),
        "thumbnail_url": og_image,
        "images": images,
        "body_html": body_html,
        "body_text": body_text,
        "body_text_length": len(body_text),
        "scraped_at": datetime.now(timezone.utc).astimezone().isoformat(),
    }


def _extract_comment_count(soup: BeautifulSoup) -> int | None:
    for li in soup.select(".article-info-label li"):
        t = li.get_text(" ", strip=True)
        m = re.search(r"댓글\s*(\d+)", t)
        if m:
            return int(m.group(1))
    return None


def list_search_url(
    page: int = 1,
    *,
    sc_word: str | None = None,
    total: int | None = None,
    sc_area: str = "A",
    view_type: str = "sm",
    box_idxno: int = 0,
) -> str:
    params: dict[str, str | int] = {
        "page": page,
        "sc_area": sc_area,
        "view_type": view_type,
        "box_idxno": box_idxno,
    }
    if total is not None:
        params["total"] = total
    if sc_word:
        params["sc_word"] = sc_word
    return f"{BASE_URL}/news/articleList.html?{urlencode(params, quote_via=quote)}"


def extract_total_from_list_html(page_html: str) -> int | None:
    """페이지네이션 링크에서 total 추출."""
    m = re.search(r"articleList\.html\?page=\d+&total=(\d+)", page_html)
    if m:
        return int(m.group(1))
    return None


def _ajax_list_params(
    page: int,
    *,
    sc_word: str | None,
    total: int,
    sc_area: str = "A",
    view_type: str = "sm",
    box_idxno: int = 0,
) -> dict[str, str | int]:
    return {
        "total": total,
        "list_per_page": LIST_PER_PAGE,
        "page_per_page": 10,
        "page": page,
        "sc_section_code": "",
        "sc_sub_section_code": "",
        "sc_serial_code": "",
        "sc_area": sc_area,
        "sc_level": "",
        "sc_article_type": "",
        "sc_view_level": "",
        "sc_sdate": "",
        "sc_edate": "",
        "sc_serial_number": "",
        "sc_word": sc_word or "",
        "sc_word2": "",
        "sc_andor": "",
        "sc_order_by": "E",
        "view_type": view_type,
        "sc_multi_code": "",
        "sc_is_image": "",
        "sc_is_movie": "",
        "sc_user_name": "",
        "box_idxno": box_idxno,
    }


def fetch_list_page_ajax(
    page: int,
    session: requests.Session,
    *,
    sc_word: str | None = None,
    total: int,
    sc_area: str = "A",
    view_type: str = "sm",
    box_idxno: int = 0,
) -> dict[str, Any]:
    """ajaxArticlePaging.php 로 페이지별 목록 조회 (2페이지 이상은 HTML이 아닌 이 API 필요)."""
    referer = list_search_url(1, sc_word=sc_word, total=total, sc_area=sc_area, view_type=view_type, box_idxno=box_idxno)
    headers = {
        "Referer": referer,
        "X-Requested-With": "XMLHttpRequest",
        "Accept": "application/json, text/javascript, */*; q=0.01",
    }
    res = session.get(
        f"{BASE_URL}/news/ajaxArticlePaging.php",
        params=_ajax_list_params(
            page,
            sc_word=sc_word,
            total=total,
            sc_area=sc_area,
            view_type=view_type,
            box_idxno=box_idxno,
        ),
        headers=headers,
        timeout=30,
    )
    res.raise_for_status()
    payload = res.json()
    if payload.get("result") != "success":
        msg = payload.get("msg") or "unknown error"
        raise RuntimeError(f"list ajax failed (page={page}): {msg}")

    items: list[dict[str, Any]] = []
    for row in payload.get("data") or []:
        idxno = int(row["idxno"])
        title = html.unescape(str(row.get("title") or "")).strip()
        items.append({
            "idxno": idxno,
            "title": title,
            "url": f"{BASE_URL}/news/articleView.html?idxno={idxno}",
            "author": html.unescape(str(row.get("user_name") or "")).strip() or None,
            "section": html.unescape(str(row.get("sectionTitle") or "")).strip() or None,
            "published_at": row.get("pub_date") or row.get("viewDate"),
        })

    return {
        "total": total,
        "page": page,
        "items": items,
        "item_count_on_page": len(items),
        "list_per_page": LIST_PER_PAGE,
        "fetch_method": "ajax",
    }


def parse_list_html(page_html: str, *, page: int | None = None) -> dict[str, Any]:
    """검색/목록 HTML에서 #section-list 기사만 추출 (1페이지 fallback)."""
    soup = BeautifulSoup(page_html, "html.parser")
    items: list[dict[str, Any]] = []
    ul = soup.select_one("#section-list > ul")
    if ul:
        for li in ul.find_all("li", recursive=False):
            a = li.select_one("h2.titles a[href*='articleView'], .titles a[href*='articleView']")
            if not a:
                continue
            href = a.get("href", "")
            m = re.search(r"idxno=(\d+)", href)
            if not m:
                continue
            title = a.get_text(" ", strip=True)
            if not title:
                continue
            items.append({
                "idxno": int(m.group(1)),
                "title": title,
                "url": _abs_url(href),
            })
    else:
        for a in soup.select("a[href*='articleView.html?idxno=']"):
            href = a.get("href", "")
            m = re.search(r"idxno=(\d+)", href)
            if not m:
                continue
            idxno = int(m.group(1))
            title = a.get_text(" ", strip=True)
            if not title or len(title) < 4:
                continue
            if any(x["idxno"] == idxno for x in items):
                continue
            items.append({
                "idxno": idxno,
                "title": title,
                "url": _abs_url(href),
            })

    total = extract_total_from_list_html(page_html)
    resolved_page = page if page is not None else 1
    page_inp = soup.select_one("input[name='page']")
    if page is None and page_inp and page_inp.get("value"):
        try:
            resolved_page = int(page_inp["value"])
        except ValueError:
            pass

    return {
        "total": total,
        "page": resolved_page,
        "items": items,
        "item_count_on_page": len(items),
        "fetch_method": "html",
    }
