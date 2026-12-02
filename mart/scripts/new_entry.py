#!/usr/bin/env python3
"""Scaffold a new phase JSON file or append an event skeleton to an existing phase."""

import argparse
import json
from pathlib import Path
import re
import sys

MART_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = MART_DIR / "data"
PHASES_DIR = DATA_DIR / "phases"


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, data):
    path.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )


def cmd_phase(args):
    site_path = DATA_DIR / "site.json"
    site = load_json(site_path)

    file_key = args.file_key or f"p{int(args.num):02d}"
    phase_path = PHASES_DIR / f"{file_key}.json"
    if phase_path.exists():
        print(f"Error: {phase_path} already exists.", file=sys.stderr)
        sys.exit(1)

    phase_data = {
        "id": args.id,
        "num": f"{int(args.num):02d}" if args.num.isdigit() else args.num,
        "navLabel": args.nav,
        "color": args.color,
        "title": args.title,
        "dates": args.dates,
        "summary": args.summary,
        "events": [],
    }
    save_json(phase_path, phase_data)

    if file_key not in site["phases"]:
        site["phases"].append(file_key)
        save_json(site_path, site)

    print(f"Created {phase_path} and registered '{file_key}' in site.json.")
    print("Note: append at least one event before running validate.py.")


def next_event_id(phase_data: dict) -> str:
    pid = phase_data["id"]
    max_idx = 0
    pattern = re.compile(rf"^{re.escape(pid)}-e(\d+)$")
    for ev in phase_data.get("events", []):
        m = pattern.match(ev.get("id", ""))
        if m:
            max_idx = max(max_idx, int(m.group(1)))
    return f"{pid}-e{max_idx + 1}"


def cmd_event(args):
    phase_key = args.phase[:-5] if args.phase.endswith(".json") else args.phase
    phase_path = PHASES_DIR / f"{phase_key}.json"
    if not phase_path.is_file():
        print(f"Error: phase file not found: {phase_path}", file=sys.stderr)
        sys.exit(1)

    phase_data = load_json(phase_path)
    eid = args.id or next_event_id(phase_data)
    scopes = [s.strip() for s in args.scopes.split(",") if s.strip()]
    tags = []
    if args.tags:
        for raw in args.tags.split(","):
            raw = raw.strip()
            if not raw:
                continue
            if ":" in raw:
                label, tone = raw.split(":", 1)
                tags.append({"label": label.strip(), "tone": tone.strip()})
            else:
                tags.append({"label": raw})

    event = {
        "id": eid,
        "date": args.date,
        "title": args.title,
        "scopes": scopes,
        "kind": args.kind,
        "tags": tags,
        "rows": [
            {"label": "事件", "html": "TODO: 填写实验背景或核心改动"},
            {"label": "现象数据", "html": "TODO: 填写关键指标与对比结果"}
        ],
        "sources": [],
    }

    phase_data.setdefault("events", []).append(event)
    save_json(phase_path, phase_data)
    print(f"Appended event '{eid}' to {phase_path}.")


def main():
    parser = argparse.ArgumentParser(
        description="Scaffold a new MART timeline phase or event entry."
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_phase = sub.add_parser("phase", help="Create a new phase JSON file and register it")
    p_phase.add_argument("--id", required=True, help="HTML section id, e.g. p10")
    p_phase.add_argument("--num", required=True, help="Display number, e.g. 10")
    p_phase.add_argument("--nav", required=True, help="Short label for top pill navigation")
    p_phase.add_argument("--title", required=True, help="Phase heading title")
    p_phase.add_argument("--dates", required=True, help="Date range string")
    p_phase.add_argument("--color", default="blue", choices=["blue", "green", "amber", "red", "purple"])
    p_phase.add_argument("--summary", default="", help="One-sentence phase summary")
    p_phase.add_argument("--file-key", help="Optional phase filename key (defaults to p<num>)")
    p_phase.set_defaults(func=cmd_phase)

    p_event = sub.add_parser("event", help="Append an event skeleton to an existing phase")
    p_event.add_argument("--phase", required=True, help="Phase file key, e.g. p09")
    p_event.add_argument("--date", required=True, help="Event date string, e.g. 12-02")
    p_event.add_argument("--title", required=True, help="Event title (supports inline HTML)")
    p_event.add_argument("--scopes", required=True, help="Comma-separated scopes, e.g. webshop,arch")
    p_event.add_argument("--kind", default="exp", choices=["breakthrough", "bug", "pivot", "exp", "live"])
    p_event.add_argument("--tags", default="", help="Comma-separated tags, optionally label:tone")
    p_event.add_argument("--id", help="Optional explicit event id (auto-incremented if omitted)")
    p_event.set_defaults(func=cmd_event)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
