#!/usr/bin/env python3
"""스크랩 JSON → 정리된 Markdown 변환.

예:
  python to_md.py 8028
  python to_md.py 8028 21136 22044
  python to_md.py --all
  python to_md.py --from-prompt ../../prompt.md
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
ARTICLES_DIR = ROOT / "data" / "scraped" / "bulkyoilbo" / "articles"
MD_DIR = ROOT / "data" / "scraped" / "bulkyoilbo" / "md"

SECTION_RE = re.compile(r"^<+\s*(.+?)\s*>+$")
IDXNO_RE = re.compile(r"idxno=(\d+)", re.I)
LIST_ITEM_RE = re.compile(r"^(\d+)\.\s+")
KEY_VALUE_RE = re.compile(r"^(.+?)\s*:\s*(.+)$")
DIVIDER_RE = re.compile(r"^-{5,}$")
PHONE_RE = re.compile(r"^0\d{1,2}[-\s]?\d{3,4}[-\s]?\d{4}$")


def _load_article(idxno: int) -> dict[str, Any]:
    path = ARTICLES_DIR / f"{idxno}.json"
    if not path.exists():
        raise FileNotFoundError(f"article json not found: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def _format_date(iso: str | None) -> str:
    if not iso:
        return "—"
    try:
        dt = datetime.fromisoformat(iso.replace("Z", "+00:00"))
        return dt.strftime("%Y-%m-%d %H:%M")
    except ValueError:
        return iso


def _clean_title(title: str) -> str:
    t = title.strip()
    m = SECTION_RE.match(t)
    if m:
        return m.group(1).strip()
    return t.strip("<> ").strip()


def _escape_md(text: str) -> str:
    return text.replace("|", "\\|")


def _body_images(data: dict[str, Any]) -> list[dict[str, Any]]:
    return [img for img in data.get("images") or [] if img.get("role") != "thumbnail"]


def _is_plain_heading(raw: str) -> bool:
    if not raw or ":" in raw or LIST_ITEM_RE.match(raw):
        return False
    if len(raw) > 48 or raw.endswith(".") or raw.endswith("다") and len(raw) > 20:
        return False
    if raw.startswith("사단법인") or raw.startswith("대한불교"):
        return len(raw) <= 22
    return len(raw) <= 32


def _format_body_lines(body_text: str) -> list[str]:
    out: list[str] = []
    after_divider = False

    for line in body_text.splitlines():
        raw = line.strip()
        if not raw:
            out.append("")
            after_divider = False
            continue

        if DIVIDER_RE.match(raw):
            out.append("---")
            after_divider = True
            continue

        m = SECTION_RE.match(raw)
        if m:
            out.append(f"## {m.group(1).strip()}")
            after_divider = False
            continue

        if after_divider and _is_plain_heading(raw):
            out.append(f"## {raw}")
            after_divider = False
            continue

        after_divider = False

        m = LIST_ITEM_RE.match(raw)
        if m:
            out.append(f"{m.group(1)}. {raw[m.end() :].strip()}")
            continue

        m = KEY_VALUE_RE.match(raw)
        if m and len(m.group(1)) <= 24:
            key, val = m.group(1).strip(), m.group(2).strip()
            if val:
                out.append(f"- **{key}**: {val}")
                continue

        if PHONE_RE.match(raw.replace("-", "").replace(" ", "")):
            out.append(f"- 연락처: `{raw}`")
            continue

        out.append(raw)

    return out


def article_to_markdown(data: dict[str, Any]) -> str:
    title = _clean_title(data.get("title") or "")
    category = data.get("category") or {}
    author = (data.get("author") or {}).get("name") or "—"
    lines: list[str] = [
        f"# {title}",
        "",
        "| 항목 | 내용 |",
        "| --- | --- |",
        f"| 출처 | [불교일보 기사 #{data['idxno']}]({data['url']}) |",
        f"| 분류 | {_escape_md(category.get('classification') or category.get('section') or '—')} |",
        f"| 작성 | {_escape_md(author)} |",
        f"| 게재일 | {_format_date(data.get('published_at'))} |",
        f"| 수정일 | {_format_date(data.get('updated_at'))} |",
        f"| 스크랩 | {_format_date(data.get('scraped_at'))} |",
        "",
    ]

    if data.get("subheading"):
        lines.extend([f"> {data['subheading']}", ""])

    if data.get("description"):
        lines.extend(["## 요약", "", data["description"].strip(), ""])

    lines.extend(["## 본문", ""])

    lines.extend(_format_body_lines(data.get("body_text") or ""))

    images = _body_images(data)
    if images:
        lines.extend(["", "## 첨부 이미지", ""])
        for i, img in enumerate(images, 1):
            alt = img.get("alt") or f"이미지 {i}"
            lines.append(f"![{alt}]({img['url']})")
            lines.append("")

    lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def write_markdown(idxno: int) -> Path:
    data = _load_article(idxno)
    md = article_to_markdown(data)
    MD_DIR.mkdir(parents=True, exist_ok=True)
    out = MD_DIR / f"{idxno}.md"
    out.write_text(md, encoding="utf-8")
    return out


def write_index(idxnos: list[int]) -> Path:
    rows: list[str] = [
        "# 불교일보 스크랩 기사 목록",
        "",
        f"총 {len(idxnos)}건 · 생성: {datetime.now().strftime('%Y-%m-%d %H:%M')}",
        "",
        "| 번호 | 제목 | 게재일 | 파일 |",
        "| --- | --- | --- | --- |",
    ]
    for idxno in sorted(idxnos):
        data = _load_article(idxno)
        title = _escape_md(_clean_title(data.get("title") or ""))
        published = _format_date(data.get("published_at"))
        rows.append(f"| {idxno} | {title} | {published} | [{idxno}.md](./{idxno}.md) |")
    rows.append("")
    out = MD_DIR / "index.md"
    out.write_text("\n".join(rows), encoding="utf-8")
    return out


def idxnos_from_prompt(path: Path) -> list[int]:
    if not path.exists():
        raise FileNotFoundError(path)
    found: list[int] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        for m in IDXNO_RE.finditer(line):
            found.append(int(m.group(1)))
    # preserve order, dedupe
    seen: set[int] = set()
    ordered: list[int] = []
    for n in found:
        if n in seen:
            continue
        seen.add(n)
        ordered.append(n)
    return ordered


def main() -> int:
    parser = argparse.ArgumentParser(description="스크랩 JSON → Markdown")
    parser.add_argument("idxnos", nargs="*", type=int, help="기사 idxno")
    parser.add_argument("--all", action="store_true", help="articles/*.json 전부 변환")
    parser.add_argument("--from-prompt", type=Path, default=None, help="prompt.md 등 URL 목록에서 idxno 추출")
    parser.add_argument("--index", action="store_true", default=True, help="index.md 생성 (기본 켜짐)")
    parser.add_argument("--no-index", action="store_false", dest="index")
    args = parser.parse_args()

    targets: list[int] = list(args.idxnos)
    if args.from_prompt:
        targets.extend(idxnos_from_prompt(args.from_prompt.resolve()))
    if args.all:
        targets.extend(
            int(p.stem)
            for p in sorted(ARTICLES_DIR.glob("*.json"))
            if p.stem.isdigit()
        )

    seen: set[int] = set()
    unique: list[int] = []
    for n in targets:
        if n in seen:
            continue
        seen.add(n)
        unique.append(n)

    if not unique:
        print("변환할 idxno가 없습니다.", file=sys.stderr)
        return 1

    for idxno in unique:
        try:
            path = write_markdown(idxno)
            print(f"md: {path}")
        except FileNotFoundError as e:
            print(f"skip {idxno}: {e}", file=sys.stderr)

    if args.index:
        existing = sorted(int(p.stem) for p in MD_DIR.glob("*.md") if p.stem.isdigit())
        index_path = write_index(existing)
        print(f"index: {index_path}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
