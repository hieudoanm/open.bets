from __future__ import annotations

import json
import os
import sqlite3
import time
from pathlib import Path
from typing import Any

from open_bets_data.football_data import normalize_match, season_years, utc_now_iso
from open_bets_data.models import SeasonData

SCHEMA_VERSION = 1

MATCH_COLUMN_TYPES: tuple[tuple[str, str], ...] = (
    ("division", "TEXT NOT NULL"),
    ("match_date", "TEXT"),
    ("match_time", "TEXT"),
    ("home_team", "TEXT NOT NULL"),
    ("away_team", "TEXT NOT NULL"),
    ("full_time_home_goals", "INTEGER"),
    ("full_time_away_goals", "INTEGER"),
    ("full_time_result", "TEXT"),
    ("half_time_home_goals", "INTEGER"),
    ("half_time_away_goals", "INTEGER"),
    ("half_time_result", "TEXT"),
    ("referee", "TEXT"),
    ("home_xg", "REAL"),
    ("away_xg", "REAL"),
    ("home_shots", "INTEGER"),
    ("away_shots", "INTEGER"),
    ("home_shots_on_target", "INTEGER"),
    ("away_shots_on_target", "INTEGER"),
    ("home_fouls", "INTEGER"),
    ("away_fouls", "INTEGER"),
    ("home_corners", "INTEGER"),
    ("away_corners", "INTEGER"),
    ("home_yellow_cards", "INTEGER"),
    ("away_yellow_cards", "INTEGER"),
    ("home_red_cards", "INTEGER"),
    ("away_red_cards", "INTEGER"),
    ("bet365_home_odds", "REAL"),
    ("bet365_draw_odds", "REAL"),
    ("bet365_away_odds", "REAL"),
    ("bet365_over_2_5_odds", "REAL"),
    ("bet365_under_2_5_odds", "REAL"),
    ("bet365_closing_home_odds", "REAL"),
    ("bet365_closing_draw_odds", "REAL"),
    ("bet365_closing_away_odds", "REAL"),
    ("bet365_closing_over_2_5_odds", "REAL"),
    ("bet365_closing_under_2_5_odds", "REAL"),
)

MATCH_COLUMNS = tuple(column for column, _ in MATCH_COLUMN_TYPES)

SCHEMA_SQL = f"""
CREATE TABLE seasons (
    season_folder TEXT PRIMARY KEY,
    season_label TEXT NOT NULL,
    start_year INTEGER NOT NULL,
    end_year INTEGER NOT NULL,
    csv_url TEXT NOT NULL,
    headers_json TEXT NOT NULL,
    source_sha256 TEXT NOT NULL,
    source_bytes INTEGER NOT NULL,
    match_count INTEGER NOT NULL,
    skipped_rows INTEGER NOT NULL,
    first_match_date TEXT,
    last_match_date TEXT,
    ingested_at TEXT NOT NULL
);

CREATE TABLE matches (
    id INTEGER PRIMARY KEY,
    season_folder TEXT NOT NULL REFERENCES seasons(season_folder),
    row_number INTEGER NOT NULL,
    match_key TEXT NOT NULL UNIQUE,
    {", ".join(f"{column} {column_type}" for column, column_type in MATCH_COLUMN_TYPES)},
    raw_json TEXT NOT NULL,
    ingested_at TEXT NOT NULL,
    UNIQUE (season_folder, row_number)
);

CREATE TABLE raw_rows (
    season_folder TEXT NOT NULL REFERENCES seasons(season_folder),
    row_number INTEGER NOT NULL,
    row_hash TEXT NOT NULL,
    values_json TEXT NOT NULL,
    PRIMARY KEY (season_folder, row_number)
);

CREATE TABLE ingest_runs (
    id INTEGER PRIMARY KEY,
    ingested_at TEXT NOT NULL,
    source_index_url TEXT NOT NULL,
    season_count INTEGER NOT NULL,
    match_count INTEGER NOT NULL,
    duration_seconds REAL NOT NULL,
    status TEXT NOT NULL
);

CREATE TABLE metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE INDEX idx_matches_date ON matches(match_date);
CREATE INDEX idx_matches_season_date ON matches(season_folder, match_date);
CREATE INDEX idx_matches_home_team ON matches(home_team);
CREATE INDEX idx_matches_away_team ON matches(away_team);
CREATE INDEX idx_matches_corners ON matches(season_folder, home_corners, away_corners);
CREATE INDEX idx_matches_bet365 ON matches(bet365_home_odds, bet365_draw_odds, bet365_away_odds);

PRAGMA user_version = {SCHEMA_VERSION};
"""


def connect(path: Path) -> sqlite3.Connection:
    connection = sqlite3.connect(path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def build_database(
    season_data: list[SeasonData],
    output_path: Path,
    source_index_url: str,
) -> dict[str, Any]:
    """Build the output SQLite database atomically from downloaded season data."""
    started = time.perf_counter()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = output_path.with_name(f"{output_path.name}.tmp")
    temporary_path.unlink(missing_ok=True)

    connection = connect(temporary_path)
    ingested_at = utc_now_iso()
    match_count = 0

    try:
        connection.executescript(SCHEMA_SQL)
        for season in sorted(season_data, key=lambda item: season_years(item.season.folder)[0]):
            normalized_rows = [normalize_match(row) for row in season.rows]
            match_dates = sorted(
                row["match_date"] for row in normalized_rows if row["match_date"] is not None
            )
            connection.execute(
                """
                INSERT INTO seasons (
                    season_folder, season_label, start_year, end_year, csv_url, headers_json,
                    source_sha256, source_bytes, match_count, skipped_rows, first_match_date,
                    last_match_date, ingested_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    season.season.folder,
                    season.season.label,
                    *season_years(season.season.folder),
                    season.season.url,
                    json.dumps(season.headers, ensure_ascii=False, separators=(",", ":")),
                    season.source_sha256,
                    season.source_bytes,
                    len(season.rows),
                    season.skipped_rows,
                    match_dates[0] if match_dates else None,
                    match_dates[-1] if match_dates else None,
                    ingested_at,
                ),
            )

            for row, normalized in zip(season.rows, normalized_rows, strict=True):
                match_count += 1
                connection.execute(
                    """
                    INSERT INTO raw_rows (season_folder, row_number, row_hash, values_json)
                    VALUES (?, ?, ?, ?)
                    """,
                    (
                        season.season.folder,
                        row.row_number,
                        row.row_hash,
                        json.dumps(row.values, ensure_ascii=False, separators=(",", ":")),
                    ),
                )
                connection.execute(
                    f"""
                    INSERT INTO matches (
                        season_folder, row_number, match_key,
                        {", ".join(MATCH_COLUMNS)},
                        raw_json, ingested_at
                    ) VALUES (
                        ?, ?, ?,
                        {", ".join("?" for _ in MATCH_COLUMNS)},
                        ?, ?
                    )
                    """,
                    (
                        season.season.folder,
                        row.row_number,
                        f"{season.season.folder}|{normalized['match_key']}",
                        *(normalized[column] for column in MATCH_COLUMNS),
                        normalized["raw_json"],
                        ingested_at,
                    ),
                )

        duration = time.perf_counter() - started
        connection.execute(
            """
            INSERT INTO ingest_runs (
                ingested_at, source_index_url, season_count, match_count,
                duration_seconds, status
            ) VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                ingested_at,
                source_index_url,
                len(season_data),
                match_count,
                duration,
                "success",
            ),
        )
        for key, value in {
            "schema_version": str(SCHEMA_VERSION),
            "source": "football-data.co.uk",
            "source_index_url": source_index_url,
            "generated_at": ingested_at,
        }.items():
            connection.execute("INSERT INTO metadata (key, value) VALUES (?, ?)", (key, value))
        connection.execute("ANALYZE")
        connection.commit()
    except Exception:
        connection.rollback()
        connection.close()
        temporary_path.unlink(missing_ok=True)
        raise
    else:
        connection.close()
        os.replace(temporary_path, output_path)

    return {
        "output_path": str(output_path),
        "season_count": len(season_data),
        "match_count": match_count,
        "duration_seconds": round(time.perf_counter() - started, 3),
    }


def inspect_database(path: Path) -> dict[str, Any]:
    if not path.exists():
        raise FileNotFoundError(f"SQLite database does not exist: {path}")
    connection = connect(path)
    try:
        table_counts = {
            table: connection.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
            for table in ("ingest_runs", "matches", "metadata", "raw_rows", "seasons")
        }
        seasons = [
            dict(row)
            for row in connection.execute(
                """
                SELECT season_folder, season_label, start_year, end_year, match_count,
                       first_match_date, last_match_date, source_bytes
                FROM seasons
                ORDER BY start_year DESC
                """
            )
        ]
        metadata = {
            row["key"]: row["value"]
            for row in connection.execute("SELECT key, value FROM metadata")
        }
    finally:
        connection.close()
    return {
        "path": str(path),
        "size_bytes": path.stat().st_size,
        "table_counts": table_counts,
        "seasons": seasons,
        "metadata": metadata,
    }
