#!/usr/bin/env python3
"""스크랩 JSON → Supabase(PostgreSQL) 업로드.

환경 변수:
  SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY

예:
  python upload.py article ../../data/scraped/bulkyoilbo/articles/8028.json
  python upload.py dir ../../data/scraped/bulkyoilbo/articles
  python upload.py article 8028.json --dry-run
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path
from typing import Any

import requests

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_ARTICLES_DIR = ROOT / "data" / "scraped" / "bulkyoilbo" / "articles"


def _load_dotenv() -> None:
    env_path = ROOT / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


def _require_env(name: str) -> str:
    value = os.environ.get(name, "").strip()
    if not value:
        print(f"missing env: {name}", file=sys.stderr)
        print("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env or shell.", file=sys.stderr)
        sys.exit(1)
    return value


def _headers(service_key: str, *, prefer: str | None = None) -> dict[str, str]:
    h = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": "application/json",
    }
    if prefer:
        h["Prefer"] = prefer
    return h


def article_row(data: dict[str, Any]) -> dict[str, Any]:
    category = data.get("category") or {}
    author = data.get("author") or {}
    return {
        "source": data.get("source", "bulkyoilbo"),
        "source_idxno": data["idxno"],
        "url": data["url"],
        "canonical_url": data.get("canonical_url"),
        "title": data["title"],
        "subheading": data.get("subheading"),
        "description": data.get("description"),
        "category_classification": category.get("classification"),
        "category_section": category.get("section"),
        "category_breadcrumb": category.get("breadcrumb"),
        "author_name": author.get("name"),
        "author_email": author.get("email"),
        "published_at": data.get("published_at"),
        "updated_at": data.get("updated_at"),
        "comment_count": data.get("comment_count"),
        "thumbnail_url": data.get("thumbnail_url"),
        "body_html": data.get("body_html"),
        "body_text": data.get("body_text"),
        "body_text_length": data.get("body_text_length"),
        "scraped_at": data.get("scraped_at"),
        "record_updated_at": data.get("scraped_at"),
    }


def image_rows(article_id: str, data: dict[str, Any]) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for i, img in enumerate(data.get("images") or []):
        rows.append({
            "article_id": article_id,
            "source": data.get("source", "bulkyoilbo"),
            "source_idxno": data["idxno"],
            "url": img["url"],
            "role": img.get("role"),
            "photo_idxno": img.get("photo_idxno"),
            "alt": img.get("alt"),
            "sort_order": i,
        })
    return rows


def _rest_base(supabase_url: str) -> str:
    base = supabase_url.rstrip("/")
    if base.endswith("/rest/v1"):
        return base
    return base + "/rest/v1"


class SupabaseUploader:
    def __init__(self, base_url: str, service_key: str, *, dry_run: bool = False) -> None:
        self.rest = _rest_base(base_url)
        self.service_key = service_key
        self.dry_run = dry_run

    def upsert_article(self, data: dict[str, Any]) -> dict[str, Any]:
        row = article_row(data)
        if self.dry_run:
            print(f"[dry-run] upsert article idxno={row['source_idxno']} title={row['title']!r}")
            return {"id": "00000000-0000-0000-0000-000000000000", **row}

        res = requests.post(
            f"{self.rest}/scraped_news_articles",
            params={"on_conflict": "source,source_idxno"},
            headers=_headers(
                self.service_key,
                prefer="resolution=merge-duplicates,return=representation",
            ),
            json=row,
            timeout=60,
        )
        if res.status_code >= 400:
            raise RuntimeError(f"article upsert failed ({res.status_code}): {res.text}")
        rows = res.json()
        if not rows:
            raise RuntimeError("article upsert returned empty body")
        return rows[0]

    def replace_images(self, article_id: str, data: dict[str, Any]) -> int:
        source = data.get("source", "bulkyoilbo")
        idxno = data["idxno"]
        if self.dry_run:
            count = len(data.get("images") or [])
            print(f"[dry-run] replace images idxno={idxno} count={count}")
            return count

        del_res = requests.delete(
            f"{self.rest}/scraped_news_images",
            params={
                "source": f"eq.{source}",
                "source_idxno": f"eq.{idxno}",
            },
            headers=_headers(self.service_key),
            timeout=60,
        )
        if del_res.status_code >= 400:
            raise RuntimeError(f"image delete failed ({del_res.status_code}): {del_res.text}")

        rows = image_rows(article_id, data)
        if not rows:
            return 0

        ins_res = requests.post(
            f"{self.rest}/scraped_news_images",
            headers=_headers(self.service_key, prefer="return=minimal"),
            json=rows,
            timeout=60,
        )
        if ins_res.status_code >= 400:
            raise RuntimeError(f"image insert failed ({ins_res.status_code}): {ins_res.text}")
        return len(rows)

    def upload_json_file(self, path: Path) -> None:
        data = json.loads(path.read_text(encoding="utf-8"))
        saved = self.upsert_article(data)
        image_count = self.replace_images(saved["id"], data)
        if os.environ.get("UPLOAD_VERBOSE") == "1":
            print(f"uploaded: idxno={data['idxno']} id={saved['id']} images={image_count} ({path.name})")


def _collect_json_paths(target: Path) -> list[Path]:
    if target.is_file():
        return [target]
    return sorted(target.glob("*.json"))


def main() -> int:
    _load_dotenv()
    parser = argparse.ArgumentParser(description="스크랩 JSON → Supabase 업로드")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_article = sub.add_parser("article", help="기사 JSON 1건")
    p_article.add_argument("path", type=Path)
    p_article.add_argument("--dry-run", action="store_true")

    p_dir = sub.add_parser("dir", help="기사 JSON 디렉터리 일괄")
    p_dir.add_argument("path", type=Path, nargs="?", default=DEFAULT_ARTICLES_DIR)
    p_dir.add_argument("--dry-run", action="store_true")

    args = parser.parse_args()
    dry_run = getattr(args, "dry_run", False)

    if not dry_run:
        base_url = _require_env("SUPABASE_URL")
        service_key = _require_env("SUPABASE_SERVICE_ROLE_KEY")
    else:
        base_url = os.environ.get("SUPABASE_URL", "https://example.supabase.co")
        service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "dry-run")

    uploader = SupabaseUploader(base_url, service_key, dry_run=dry_run)

    if args.cmd == "article":
        paths = _collect_json_paths(args.path)
    else:
        paths = _collect_json_paths(args.path)

    if not paths:
        print(f"no json files: {args.path}", file=sys.stderr)
        return 1

    ok = failed = 0
    total = len(paths)
    batch = max(1, total // 20)  # 약 20회 진행 로그
    for i, path in enumerate(paths, start=1):
        try:
            uploader.upload_json_file(path)
            ok += 1
            if i == 1 or i == total or i % batch == 0:
                print(f"progress: {i}/{total} uploaded={ok} failed={failed}")
        except (OSError, json.JSONDecodeError, RuntimeError, requests.RequestException) as e:
            failed += 1
            print(f"error {path.name}: {e}", file=sys.stderr)

    print(f"done: {ok}/{total} failed={failed}")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
