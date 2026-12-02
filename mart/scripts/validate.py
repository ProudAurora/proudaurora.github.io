#!/usr/bin/env python3
"""Schema & integrity validator for modular MART timeline JSON data."""

import json
from pathlib import Path
import sys

VALID_COLORS = {"blue", "green", "amber", "red", "purple"}
VALID_TAG_TONES = {"green", "red", "amber", "purple", "blue"}
VALID_ROW_TONES = {"hl", "bad"}
VALID_CALLOUT_TONES = {"blue", "green", "amber", "red"}
VALID_BLOCK_TYPES = {"p", "list", "formula", "table", "figure", "callout", "code"}


class Validator:
    def __init__(self, mart_dir: Path):
        self.mart_dir = mart_dir
        self.data_dir = mart_dir / "data"
        self.errors = []
        self.warnings = []
        self.stats = {
            "phases": 0,
            "events": 0,
            "event_tables": 0,
            "formulas": 0,
            "leaderboard_rows": 0,
            "lessons": 0,
        }

    def err(self, msg: str):
        self.errors.append(msg)

    def warn(self, msg: str):
        self.warnings.append(msg)

    def load_json(self, path: Path):
        if not path.is_file():
            self.err(f"Missing file: {path}")
            return None
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            self.err(f"Invalid JSON in {path}: {exc}")
            return None

    def require_non_empty_str(self, obj, key, ctx):
        val = obj.get(key)
        if not isinstance(val, str) or not val.strip():
            self.err(f"{ctx}: missing or empty string '{key}'")
            return ""
        return val

    def validate_table(self, tbl, ctx):
        headers = tbl.get("headers")
        rows = tbl.get("rows")
        if not isinstance(headers, list) or not headers:
            self.err(f"{ctx}: table 'headers' must be a non-empty list")
            return
        if not isinstance(rows, list) or not rows:
            self.err(f"{ctx}: table 'rows' must be a non-empty list")
            return
        ncols = len(headers)
        for idx, row in enumerate(rows):
            if not isinstance(row, dict):
                self.err(f"{ctx}: row[{idx}] must be an object")
                continue
            tone = row.get("tone")
            if tone is not None and tone not in VALID_ROW_TONES:
                self.err(f"{ctx}: row[{idx}] invalid tone '{tone}'")
            cells = row.get("cells")
            if not isinstance(cells, list) or len(cells) != ncols:
                self.err(
                    f"{ctx}: row[{idx}] has {len(cells) if isinstance(cells, list) else 'non-list'} cells, expected {ncols}"
                )

    def validate_block(self, blk, ctx):
        if not isinstance(blk, dict):
            self.err(f"{ctx}: block must be an object")
            return
        btype = blk.get("type")
        if btype not in VALID_BLOCK_TYPES:
            self.err(f"{ctx}: unsupported block type '{btype}'")
            return
        if btype in {"p", "formula", "callout"}:
            self.require_non_empty_str(blk, "html", ctx)
            if btype == "formula":
                self.stats["formulas"] += 1
            if btype == "callout" and blk.get("tone") is not None:
                if blk["tone"] not in VALID_CALLOUT_TONES:
                    self.err(f"{ctx}: invalid callout tone '{blk['tone']}'")
        elif btype == "list":
            items = blk.get("items")
            if not isinstance(items, list) or not items:
                self.err(f"{ctx}: list block 'items' must be a non-empty list")
        elif btype == "table":
            self.stats["event_tables"] += 1
            self.validate_table(blk, ctx)
        elif btype == "figure":
            src = self.require_non_empty_str(blk, "src", ctx)
            if src and not src.startswith(("http://", "https://", "data:")):
                rel = src[2:] if src.startswith("./") else src
                target = (self.mart_dir / rel).resolve()
                if not target.is_file():
                    self.err(f"{ctx}: figure image not found at {target}")
        elif btype == "code":
            self.require_non_empty_str(blk, "text", ctx)

    def validate(self) -> bool:
        site = self.load_json(self.data_dir / "site.json")
        leaderboard = self.load_json(self.data_dir / "leaderboard.json")
        lessons = self.load_json(self.data_dir / "lessons.json")
        if site is None or leaderboard is None or lessons is None:
            return False

        # Validate site.json
        for k in ("pageTitle", "title", "subtitle"):
            self.require_non_empty_str(site, k, "site.json")
        meta = site.get("meta")
        if not isinstance(meta, dict):
            self.err("site.json: 'meta' must be an object")
        else:
            self.require_non_empty_str(meta, "period", "site.json.meta")
            if not isinstance(meta.get("spanDays"), int) or meta["spanDays"] <= 0:
                self.err("site.json.meta: 'spanDays' must be a positive integer")
            if not isinstance(meta.get("benchmarks"), list) or not meta["benchmarks"]:
                self.err("site.json.meta: 'benchmarks' must be a non-empty list")

        # Extract valid scopes & kinds from site.json
        filters = site.get("filters") or {}
        valid_scopes = {
            s["id"] for s in (filters.get("scopes") or [])
            if isinstance(s, dict) and s.get("id") and s["id"] != "all"
        }
        valid_kinds = set()
        for k in (filters.get("kinds") or []):
            if isinstance(k, dict) and k.get("id") and k["id"] != "all":
                valid_kinds.add(k["id"])
                for alias in (k.get("aliases") or []):
                    valid_kinds.add(alias)

        # Validate leaderboard.json
        self.require_non_empty_str(leaderboard, "title", "leaderboard.json")
        self.validate_table(leaderboard, "leaderboard.json")
        self.stats["leaderboard_rows"] = len(leaderboard.get("rows") or [])

        # Validate lessons.json
        self.require_non_empty_str(lessons, "title", "lessons.json")
        if lessons.get("color") not in VALID_COLORS:
            self.err(f"lessons.json: invalid color '{lessons.get('color')}'")
        l_items = lessons.get("items")
        if not isinstance(l_items, list) or not l_items:
            self.err("lessons.json: 'items' must be a non-empty list")
        else:
            for i, item in enumerate(l_items):
                self.require_non_empty_str(item, "title", f"lessons.json.items[{i}]")
                self.require_non_empty_str(item, "html", f"lessons.json.items[{i}]")
            self.stats["lessons"] = len(l_items)

        # Validate phase files listed in site.json
        phase_keys = site.get("phases")
        if not isinstance(phase_keys, list) or not phase_keys:
            self.err("site.json: 'phases' must be a non-empty list")
            return False

        phases_dir = self.data_dir / "phases"
        seen_phase_ids = set()
        seen_phase_nums = set()
        seen_event_ids = set()

        for key in phase_keys:
            p_path = phases_dir / f"{key}.json"
            pdata = self.load_json(p_path)
            if pdata is None:
                continue
            self.stats["phases"] += 1
            ctx = f"phases/{key}.json"

            pid = self.require_non_empty_str(pdata, "id", ctx)
            pnum = self.require_non_empty_str(pdata, "num", ctx)
            self.require_non_empty_str(pdata, "navLabel", ctx)
            self.require_non_empty_str(pdata, "title", ctx)
            self.require_non_empty_str(pdata, "dates", ctx)

            if pid in seen_phase_ids:
                self.err(f"{ctx}: duplicate phase id '{pid}'")
            seen_phase_ids.add(pid)
            if pnum in seen_phase_nums:
                self.err(f"{ctx}: duplicate phase num '{pnum}'")
            seen_phase_nums.add(pnum)

            if pdata.get("color") not in VALID_COLORS:
                self.err(f"{ctx}: invalid color '{pdata.get('color')}'")

            events = pdata.get("events")
            if not isinstance(events, list) or not events:
                self.err(f"{ctx}: 'events' must be a non-empty list")
                continue

            for idx, ev in enumerate(events):
                ectx = f"{ctx}.events[{idx}]"
                eid = self.require_non_empty_str(ev, "id", ectx)
                if eid in seen_event_ids:
                    self.err(f"{ectx}: duplicate event id '{eid}'")
                seen_event_ids.add(eid)

                self.require_non_empty_str(ev, "date", ectx)
                self.require_non_empty_str(ev, "title", ectx)

                scopes = ev.get("scopes")
                if not isinstance(scopes, list) or not scopes:
                    self.err(f"{ectx}: 'scopes' must be a non-empty list")
                else:
                    for sc in scopes:
                        if sc not in valid_scopes:
                            self.err(f"{ectx}: unknown scope '{sc}'")

                kind = ev.get("kind")
                if kind not in valid_kinds:
                    self.err(f"{ectx}: unknown kind '{kind}'")

                tags = ev.get("tags")
                if not isinstance(tags, list):
                    self.err(f"{ectx}: 'tags' must be a list")
                else:
                    for tidx, tag in enumerate(tags):
                        if not isinstance(tag, dict):
                            self.err(f"{ectx}.tags[{tidx}]: must be an object")
                            continue
                        self.require_non_empty_str(tag, "label", f"{ectx}.tags[{tidx}]")
                        if tag.get("tone") is not None and tag["tone"] not in VALID_TAG_TONES:
                            self.err(f"{ectx}.tags[{tidx}]: invalid tone '{tag['tone']}'")

                rows = ev.get("rows")
                if not isinstance(rows, list) or not rows:
                    self.err(f"{ectx}: 'rows' must be a non-empty list")
                else:
                    for ridx, row in enumerate(rows):
                        rctx = f"{ectx}.rows[{ridx}]"
                        self.require_non_empty_str(row, "label", rctx)
                        has_html = "html" in row
                        has_blocks = "blocks" in row
                        if has_html == has_blocks:
                            self.err(f"{rctx}: must specify exactly one of 'html' or 'blocks'")
                        elif has_html:
                            self.require_non_empty_str(row, "html", rctx)
                        else:
                            blocks = row.get("blocks")
                            if not isinstance(blocks, list) or not blocks:
                                self.err(f"{rctx}: 'blocks' must be a non-empty list")
                            else:
                                for bidx, blk in enumerate(blocks):
                                    self.validate_block(blk, f"{rctx}.blocks[{bidx}]")

                sources = ev.get("sources")
                if sources is not None and not isinstance(sources, list):
                    self.err(f"{ectx}: 'sources' must be a list")

                self.stats["events"] += 1

        # Warn on unregistered JSON files in data/phases/
        registered = {f"{k}.json" for k in phase_keys}
        if phases_dir.is_dir():
            for p in sorted(phases_dir.glob("*.json")):
                if p.name not in registered:
                    self.warn(f"Unregistered phase file in data/phases/: {p.name}")

        return len(self.errors) == 0


def main():
    mart_dir = Path(__file__).resolve().parent.parent
    v = Validator(mart_dir)
    ok = v.validate()

    print(
        f"Summary: {v.stats['phases']} phases, {v.stats['events']} events, "
        f"{v.stats['leaderboard_rows']} leaderboard rows, "
        f"{v.stats['event_tables']} event tables, "
        f"{v.stats['formulas']} formulas, {v.stats['lessons']} lessons."
    )
    for w in v.warnings:
        print(f"WARNING: {w}", file=sys.stderr)
    for e in v.errors:
        print(f"ERROR: {e}", file=sys.stderr)
    print(f"Result: {len(v.errors)} errors, {len(v.warnings)} warnings.")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
