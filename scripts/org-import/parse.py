#!/usr/bin/env python3
"""org_list.md → member_organizations.json 전처리."""

from __future__ import annotations

import argparse
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_SOURCE = ROOT / "web-client" / "src" / "data" / "org_list.md"
DEFAULT_OUTPUT = ROOT / "data" / "processed" / "member_organizations.json"

BRANCH_RULES: list[tuple[str, str]] = [
    ("서울특별시", "서울"),
    ("서울시", "서울"),
    ("서울", "서울"),
    ("경기도", "경기"),
    ("경기", "경기"),
    ("강원특별자치도", "강원"),
    ("강원도", "강원"),
    ("걍원도", "강원"),
    ("강원", "강원"),
    ("충청남도", "충남"),
    ("충남", "충남"),
    ("충청북도", "충북"),
    ("충북", "충북"),
    ("전라남도", "전남"),
    ("전남", "전남"),
    ("전라북도", "전북"),
    ("전북특별자치도", "전북"),
    ("전북", "전북"),
    ("경상남도", "경남"),
    ("경남", "경남"),
    ("경상북도", "경북"),
    ("경북", "경북"),
    ("부산광역시", "부산"),
    ("부산시", "부산"),
    ("부산", "부산"),
    ("대구광역시", "대구"),
    ("대구시", "대구"),
    ("대구", "대구"),
    ("인천광역시", "인천"),
    ("인천", "인천"),
    ("광주광역시", "광주"),
    ("광주", "광주"),
    ("대전광역시", "대전"),
    ("대전", "대전"),
    ("울산광역시", "울산"),
    ("울산", "울산"),
    ("제주특별자치도", "제주"),
    ("제주", "제주"),
    ("남양주시", "경기"),
    ("안성시", "경기"),
    ("용인시", "경기"),
    ("양평군", "경기"),
    ("둉인시", "경기"),
    ("부산진구", "부산"),
]


def infer_branch(address: str) -> str:
    compact = address.replace(" ", "")
    for key, branch in BRANCH_RULES:
        if key in compact:
            return branch
    return "기타"


def _clean(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def _extract_field(pattern: str, text: str) -> str:
    m = re.search(pattern, text, re.S)
    return _clean(m.group(1)) if m else ""


def parse_org_list(text: str) -> list[dict[str, Any]]:
    blocks = re.split(r"\n(?=\d+\.)", text.strip())
    orgs: list[dict[str, Any]] = []

    for block in blocks:
        header = re.match(r"^(\d+)\.\s*(.+?)(?:\n|$)", block.strip())
        if not header:
            continue

        org_no = int(header.group(1))
        name = _clean(header.group(2))
        body = block[header.end() :]

        address = _extract_field(r"주소\s*:\s*(.*?)(?:대표자|법명|성명|직위|$)", body)
        dharma_parts = [_clean(x) for x in re.findall(r"법명\s*:\s*([^법성직]+)", body) if _clean(x)]
        legal_name = _extract_field(r"성명\s*:\s*(.*?)(?:직위|$)", body)
        title = _extract_field(r"직위\s*:\s*(.*)$", body)

        dharma_name = ", ".join(dharma_parts) if dharma_parts else ""
        if not legal_name and len(dharma_parts) >= 2:
            dharma_name = dharma_parts[0]
            legal_name = dharma_parts[1]
        elif not legal_name and len(dharma_parts) == 1 and not title:
            legal_name = dharma_parts[0]
            dharma_name = ""

        representative = legal_name or (dharma_parts[-1] if dharma_parts else "")

        orgs.append({
            "org_no": org_no,
            "name": name,
            "branch": infer_branch(address),
            "address": address,
            "dharma_name": dharma_name or None,
            "legal_name": legal_name or None,
            "representative": representative or "—",
            "title": title or None,
        })

    return orgs


def main() -> int:
    parser = argparse.ArgumentParser(description="org_list.md 전처리")
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    text = args.source.read_text(encoding="utf-8")
    items = parse_org_list(text)
    payload = {
        "source": str(args.source.relative_to(ROOT)),
        "parsed_at": datetime.now(timezone.utc).astimezone().isoformat(),
        "count": len(items),
        "items": items,
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"saved: {args.output}")
    print(f"count: {len(items)}")
    incomplete = [x for x in items if x["representative"] == "—" or not x["address"]]
    print(f"incomplete: {len(incomplete)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
