#!/usr/bin/env python3
"""member_organizations.json → Supabase 업로드."""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path
from typing import Any

import requests

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_INPUT = ROOT / "data" / "processed" / "member_organizations.json"


def _load_dotenv() -> None:
    env_path = ROOT / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def _require_env(name: str) -> str:
    value = os.environ.get(name, "").strip()
    if not value:
        print(f"missing env: {name}", file=sys.stderr)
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


def _rest_base(supabase_url: str) -> str:
    base = supabase_url.rstrip("/")
    return base if base.endswith("/rest/v1") else base + "/rest/v1"


def to_row(item: dict[str, Any]) -> dict[str, Any]:
    return {
        "org_no": item["org_no"],
        "name": item["name"],
        "branch": item["branch"],
        "address": item["address"] or "—",
        "dharma_name": item.get("dharma_name"),
        "legal_name": item.get("legal_name"),
        "representative": item["representative"],
        "title": item.get("title"),
    }


def main() -> int:
    _load_dotenv()
    parser = argparse.ArgumentParser(description="회원단체 JSON → Supabase")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    payload = json.loads(args.input.read_text(encoding="utf-8"))
    items = payload.get("items") or []
    if not items:
        print("no items", file=sys.stderr)
        return 1

    if args.dry_run:
        print(f"[dry-run] would upload {len(items)} organizations")
        return 0

    base_url = _require_env("SUPABASE_URL")
    service_key = _require_env("SUPABASE_SERVICE_ROLE_KEY")
    rest = _rest_base(base_url)

    rows = [to_row(item) for item in items]
    res = requests.post(
        f"{rest}/member_organizations",
        params={"on_conflict": "org_no"},
        headers=_headers(service_key, prefer="resolution=merge-duplicates,return=minimal"),
        json=rows,
        timeout=120,
    )
    if res.status_code >= 400:
        print(f"upload failed ({res.status_code}): {res.text}", file=sys.stderr)
        return 1

    print(f"uploaded: {len(rows)} organizations")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
