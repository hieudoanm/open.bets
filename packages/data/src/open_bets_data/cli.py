from __future__ import annotations

import argparse
import json
from collections.abc import Sequence
from pathlib import Path

from open_bets_data.db import build_database, inspect_database
from open_bets_data.football_data import (
    ENGLAND_INDEX_URL,
    discover_premier_league_csvs,
    fetch_text,
    load_all_seasons,
)

PACKAGE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_OUTPUT = PACKAGE_ROOT / "out" / "premier-league.sqlite"


def _csv_folders(value: str) -> list[str]:
    return [part.strip() for part in value.split(",") if part.strip()]


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="open-bets-data",
        description="Ingest Premier League data from football-data.co.uk into SQLite.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    ingest = subparsers.add_parser(
        "ingest", help="download all seasons and rebuild the SQLite output"
    )
    ingest.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="SQLite output path")
    ingest.add_argument(
        "--seasons",
        type=_csv_folders,
        default=None,
        help="optional comma-separated season folders such as 2627,2526",
    )
    ingest.add_argument("--timeout", type=float, default=30.0, help="HTTP timeout in seconds")
    ingest.add_argument("--workers", type=int, default=4, help="parallel CSV downloads")
    ingest.add_argument("--json", action="store_true", help="print machine-readable output")

    inspect = subparsers.add_parser("inspect", help="print SQLite output summary")
    inspect.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="SQLite output path")
    inspect.add_argument("--json", action="store_true", help="print machine-readable output")
    return parser


def run_ingest(args: argparse.Namespace) -> int:
    index_html = fetch_text(ENGLAND_INDEX_URL, timeout=args.timeout)
    seasons = discover_premier_league_csvs(index_html)
    if args.seasons:
        wanted = set(args.seasons)
        seasons = [season for season in seasons if season.folder in wanted]
        missing = wanted.difference(season.folder for season in seasons)
        if missing:
            raise ValueError(f"unknown Premier League season folders: {', '.join(sorted(missing))}")
    if not seasons:
        raise ValueError("no Premier League CSV links discovered")

    loaded = load_all_seasons(seasons, timeout=args.timeout, workers=args.workers)
    result = build_database(loaded, args.output, ENGLAND_INDEX_URL)
    result["skipped_rows"] = sum(season.skipped_rows for season in loaded)

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print(f"Wrote {result['match_count']} matches across {result['season_count']} seasons")
        print(f"SQLite output: {result['output_path']}")
        print(f"Ingestion time: {result['duration_seconds']:.3f}s")
    return 0


def run_inspect(args: argparse.Namespace) -> int:
    summary = inspect_database(args.output)
    if args.json:
        print(json.dumps(summary, indent=2))
    else:
        counts = summary["table_counts"]
        print(f"SQLite output: {summary['path']} ({summary['size_bytes']} bytes)")
        print(
            "Seasons: {seasons}; matches: {matches}; raw rows: {raw_rows}".format(
                seasons=counts.get("seasons", 0),
                matches=counts.get("matches", 0),
                raw_rows=counts.get("raw_rows", 0),
            )
        )
        if summary["seasons"]:
            newest = summary["seasons"][0]
            oldest = summary["seasons"][-1]
            print(
                "Coverage: {oldest_label} through {newest_label}".format(
                    oldest_label=oldest["season_label"], newest_label=newest["season_label"]
                )
            )
    return 0


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.command == "ingest":
        return run_ingest(args)
    if args.command == "inspect":
        return run_inspect(args)
    parser.error(f"unknown command: {args.command}")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
