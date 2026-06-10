#!/usr/bin/env python3
"""불교일보 기사 스크랩 CLI.

예:
  python scrape.py article 8028
  python scrape.py list --word 유영준 --page 1
  python scrape.py list-all --word 유영준 --total 1194
  python scrape.py batch --word 유영준 --from-page 1 --to-page 3
  python scrape.py batch-lists --word 유영준
  python scrape.py batch-lists --word 유영준 --from-page 2 --to-page 10
  python scrape.py batch --idxnos 8028,22311
  python scrape.py migrate 8028
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import time
from pathlib import Path

import requests

from parser import (
    BASE_URL,
    LIST_PER_PAGE,
    USER_AGENT,
    extract_total_from_list_html,
    fetch_list_page_ajax,
    list_search_url,
    parse_article_html,
)

ROOT = Path(__file__).resolve().parents[2]
OUTPUT_DIR = ROOT / "data" / "scraped" / "bulkyoilbo"
_LIST_SESSION: requests.Session | None = None


def _list_session() -> requests.Session:
    global _LIST_SESSION
    if _LIST_SESSION is None:
        _LIST_SESSION = requests.Session()
        _LIST_SESSION.headers.update({"User-Agent": USER_AGENT})
    return _LIST_SESSION


def fetch(url: str) -> str:
    res = _list_session().get(url, timeout=30)
    res.raise_for_status()
    res.encoding = res.apparent_encoding or "utf-8"
    return res.text


def _resolve_list_total(word: str | None, total: int | None) -> int:
    if total is not None:
        return total
    html = fetch(list_search_url(1, sc_word=word))
    parsed = extract_total_from_list_html(html)
    if parsed is not None:
        return parsed
    raise RuntimeError(
        "total을 알 수 없습니다. --total 1194 처럼 검색 결과 건수를 직접 지정하세요."
    )


def _last_list_page(total: int) -> int:
    return (total + LIST_PER_PAGE - 1) // LIST_PER_PAGE


def save_json(data: dict, rel_path: str) -> Path:
    out = OUTPUT_DIR / rel_path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out


def cmd_article(idxno: int) -> Path:
    url = f"{BASE_URL}/news/articleView.html?idxno={idxno}"
    html = fetch(url)
    data = parse_article_html(html, idxno, url)
    path = save_json(data, f"articles/{idxno}.json")
    print(f"saved: {path}")
    print(f"title: {data['title']}")
    print(f"images: {len(data['images'])}")
    print(f"body_text_length: {data['body_text_length']}")
    return path


def _article_json_path(idxno: int) -> Path:
    return OUTPUT_DIR / "articles" / f"{idxno}.json"


def _load_list_idxnos(list_path: Path) -> list[int]:
    data = json.loads(list_path.read_text(encoding="utf-8"))
    return [item["idxno"] for item in data.get("items", [])]


def _list_page_key(path: Path) -> int:
    m = re.search(r"_page(\d+)\.json$", path.name)
    return int(m.group(1)) if m else 0


def _resolve_list_files(
    *,
    word: str | None,
    glob_pattern: str | None,
    from_page: int | None,
    to_page: int | None,
) -> list[Path]:
    lists_dir = OUTPUT_DIR / "lists"
    if glob_pattern:
        paths = list(lists_dir.glob(glob_pattern))
    elif word:
        paths = list(lists_dir.glob(f"{word}_page*.json"))
    else:
        paths = list(lists_dir.glob("*.json"))

    paths = sorted(paths, key=_list_page_key)
    if from_page is not None:
        paths = [p for p in paths if _list_page_key(p) >= from_page]
    if to_page is not None:
        paths = [p for p in paths if _list_page_key(p) <= to_page]
    return paths


def _fetch_articles(
    idxnos: list[int],
    *,
    skip_existing: bool,
    delay_sec: float,
) -> tuple[int, int, int]:
    saved = skipped = failed = 0
    for i, idxno in enumerate(idxnos):
        if skip_existing and _article_json_path(idxno).exists():
            skipped += 1
            continue
        try:
            cmd_article(idxno)
            saved += 1
        except requests.RequestException as e:
            failed += 1
            print(f"error idxno={idxno}: {e}", file=sys.stderr)
        if i < len(idxnos) - 1 and delay_sec > 0:
            time.sleep(delay_sec)
    return saved, skipped, failed


def cmd_batch_lists(
    word: str | None,
    glob_pattern: str | None,
    from_page: int | None,
    to_page: int | None,
    *,
    skip_existing: bool,
    delay_sec: float,
) -> None:
    """lists/*.json 파일을 페이지 순서대로 읽어 상세 기사를 스크랩."""
    list_files = _resolve_list_files(
        word=word,
        glob_pattern=glob_pattern,
        from_page=from_page,
        to_page=to_page,
    )
    if not list_files:
        print("list json not found", file=sys.stderr)
        return

    print(f"list files: {len(list_files)}")
    total_saved = total_skipped = total_failed = 0
    seen: set[int] = set()

    for list_path in list_files:
        page = _list_page_key(list_path)
        idxnos = _load_list_idxnos(list_path)
        targets = [idxno for idxno in idxnos if idxno not in seen]
        for idxno in idxnos:
            seen.add(idxno)

        print(f"[page {page}] {list_path.name} items={len(idxnos)} new={len(targets)}")
        if not targets:
            continue

        saved, skipped, failed = _fetch_articles(
            targets,
            skip_existing=skip_existing,
            delay_sec=delay_sec,
        )
        total_saved += saved
        total_skipped += skipped
        total_failed += failed
        print(f"[page {page}] saved={saved} skipped={skipped} failed={failed}")

    print(
        "batch-lists done: "
        f"files={len(list_files)} saved={total_saved} "
        f"skipped={total_skipped} failed={total_failed} unique_idxnos={len(seen)}"
    )


def cmd_batch(
    word: str | None,
    from_page: int,
    to_page: int,
    idxnos: list[int] | None,
    total: int | None,
    *,
    skip_existing: bool,
    delay_sec: float,
) -> None:
    targets: list[int] = []

    if idxnos:
        targets.extend(idxnos)
    else:
        for page in range(from_page, to_page + 1):
            list_path = cmd_list(word, page, total=total)
            targets.extend(_load_list_idxnos(list_path))
            if page < to_page and delay_sec > 0:
                time.sleep(delay_sec)

    seen: set[int] = set()
    unique_targets = []
    for idxno in targets:
        if idxno in seen:
            continue
        seen.add(idxno)
        unique_targets.append(idxno)

    saved, skipped, failed = _fetch_articles(
        unique_targets,
        skip_existing=skip_existing,
        delay_sec=delay_sec,
    )
    print(f"batch done: saved={saved} skipped={skipped} failed={failed} total={len(unique_targets)}")


def cmd_migrate(idxno: int, *, upload: bool, dry_run: bool) -> int:
    cmd_article(idxno)
    if not upload:
        print("json only (pass --upload to push Supabase)")
        return 0

    script = Path(__file__).resolve().parent / "upload.py"
    cmd = [sys.executable, str(script), "article", str(_article_json_path(idxno))]
    if dry_run:
        cmd.append("--dry-run")
    return subprocess.call(cmd)


def cmd_list(word: str | None, page: int, *, total: int | None = None) -> Path:
    resolved_total = _resolve_list_total(word, total)
    data = fetch_list_page_ajax(
        page,
        _list_session(),
        sc_word=word,
        total=resolved_total,
    )
    data["source_url"] = list_search_url(page, sc_word=word, total=resolved_total)
    data["search_word"] = word
    suffix = word or "all"
    path = save_json(data, f"lists/{suffix}_page{page}.json")
    first_idxno = data["items"][0]["idxno"] if data["items"] else None
    last_idxno = data["items"][-1]["idxno"] if data["items"] else None
    print(f"saved: {path}")
    print(
        f"page: {page} | total: {resolved_total} | items: {data['item_count_on_page']} "
        f"| idxno: {first_idxno} .. {last_idxno}"
    )
    return path


def cmd_list_all(
    word: str | None,
    *,
    total: int | None,
    from_page: int,
    to_page: int | None,
    delay_sec: float,
) -> None:
    resolved_total = _resolve_list_total(word, total)
    last_page = _last_list_page(resolved_total)
    end_page = to_page if to_page is not None else last_page
    if end_page > last_page:
        end_page = last_page

    print(f"list-all: total={resolved_total} pages={from_page}-{end_page} word={word!r}")
    for page in range(from_page, end_page + 1):
        cmd_list(word, page, total=resolved_total)
        if page < end_page and delay_sec > 0:
            time.sleep(delay_sec)
    print(f"list-all done: {end_page - from_page + 1} files")


def main() -> int:
    parser = argparse.ArgumentParser(description="불교일보 뉴스 스크랩")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_article = sub.add_parser("article", help="기사 상세 1건")
    p_article.add_argument("idxno", type=int)

    p_list = sub.add_parser("list", help="기사 목록 1페이지")
    p_list.add_argument("--word", default=None)
    p_list.add_argument("--page", type=int, default=1)
    p_list.add_argument("--total", type=int, default=None, help="검색 결과 총 건수 (예: 1194)")

    p_list_all = sub.add_parser("list-all", help="기사 목록 전체 페이지 수집")
    p_list_all.add_argument("--word", default=None)
    p_list_all.add_argument("--total", type=int, default=None, help="검색 결과 총 건수 (예: 1194)")
    p_list_all.add_argument("--from-page", type=int, default=1)
    p_list_all.add_argument("--to-page", type=int, default=None)
    p_list_all.add_argument("--delay", type=float, default=0.3, help="페이지 간 대기(초)")

    p_batch = sub.add_parser("batch", help="목록+상세 배치 스크랩")
    p_batch.add_argument("--word", default=None)
    p_batch.add_argument("--total", type=int, default=None, help="검색 결과 총 건수 (예: 1194)")
    p_batch.add_argument("--from-page", type=int, default=1)
    p_batch.add_argument("--to-page", type=int, default=1)
    p_batch.add_argument("--idxnos", default=None, help="쉼표 구분 idxno (목록 생략)")
    p_batch.add_argument("--skip-existing", action="store_true", default=True)
    p_batch.add_argument("--no-skip-existing", action="store_false", dest="skip_existing")
    p_batch.add_argument("--delay", type=float, default=0.5, help="요청 간 대기(초)")

    p_batch_lists = sub.add_parser(
        "batch-lists",
        help="lists/*.json 파일 순서대로 상세 기사 스크랩",
    )
    p_batch_lists.add_argument("--word", default=None, help="목록 파일 접두사 (예: 유영준)")
    p_batch_lists.add_argument("--glob", default=None, dest="glob_pattern", help='glob 패턴 (예: "유영준_page*.json")')
    p_batch_lists.add_argument("--from-page", type=int, default=None, help="시작 페이지 번호")
    p_batch_lists.add_argument("--to-page", type=int, default=None, help="끝 페이지 번호")
    p_batch_lists.add_argument("--skip-existing", action="store_true", default=True)
    p_batch_lists.add_argument("--no-skip-existing", action="store_false", dest="skip_existing")
    p_batch_lists.add_argument("--delay", type=float, default=0.5, help="요청 간 대기(초)")

    p_migrate = sub.add_parser("migrate", help="스크랩 후 Supabase 업로드")
    p_migrate.add_argument("idxno", type=int)
    p_migrate.add_argument("--upload", action="store_true", help="Supabase 업로드까지 수행")
    p_migrate.add_argument("--dry-run", action="store_true")

    args = parser.parse_args()
    try:
        if args.cmd == "article":
            cmd_article(args.idxno)
        elif args.cmd == "list":
            cmd_list(args.word, args.page, total=args.total)
        elif args.cmd == "list-all":
            cmd_list_all(
                args.word,
                total=args.total,
                from_page=args.from_page,
                to_page=args.to_page,
                delay_sec=args.delay,
            )
        elif args.cmd == "batch":
            idxnos = None
            if args.idxnos:
                idxnos = [int(x.strip()) for x in args.idxnos.split(",") if x.strip()]
            cmd_batch(
                args.word,
                args.from_page,
                args.to_page,
                idxnos,
                args.total,
                skip_existing=args.skip_existing,
                delay_sec=args.delay,
            )
        elif args.cmd == "batch-lists":
            cmd_batch_lists(
                args.word,
                args.glob_pattern,
                args.from_page,
                args.to_page,
                skip_existing=args.skip_existing,
                delay_sec=args.delay,
            )
        else:
            return cmd_migrate(args.idxno, upload=args.upload, dry_run=args.dry_run)
    except (requests.RequestException, RuntimeError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
