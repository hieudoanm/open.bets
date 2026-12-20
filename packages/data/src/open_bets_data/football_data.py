from __future__ import annotations

import csv
import hashlib
import io
import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from urllib.parse import urljoin
from urllib.request import Request, urlopen

from open_bets_data.models import CsvMatchRow, NormalizedMatch, SeasonCsv, SeasonData

ENGLAND_INDEX_URL = "https://football-data.co.uk/englandm.php"
USER_AGENT = "open.bets-data-ingester/0.1 (+https://github.com/hieudoanm/open.bets)"

_CSV_HREF_PATTERN = re.compile(
    r"href=[\"'](?P<href>(?:https?://football-data\.co\.uk/)?/?mmz4281/(?P<folder>\d{4})/E0\.csv)[\"']",
    re.IGNORECASE,
)

_CORE_COLUMNS = {
    "division": ("Div",),
    "match_date": ("Date",),
    "match_time": ("Time",),
    "home_team": ("HomeTeam",),
    "away_team": ("AwayTeam",),
    "full_time_home_goals": ("FTHG",),
    "full_time_away_goals": ("FTAG",),
    "full_time_result": ("FTR",),
    "half_time_home_goals": ("HTHG",),
    "half_time_away_goals": ("HTAG",),
    "half_time_result": ("HTR",),
    "referee": ("Referee",),
    "home_xg": ("HxG",),
    "away_xg": ("AxG",),
    "home_shots": ("HS",),
    "away_shots": ("AS",),
    "home_shots_on_target": ("HST",),
    "away_shots_on_target": ("AST",),
    "home_fouls": ("HF",),
    "away_fouls": ("AF",),
    "home_corners": ("HC",),
    "away_corners": ("AC",),
    "home_yellow_cards": ("HY",),
    "away_yellow_cards": ("AY",),
    "home_red_cards": ("HR",),
    "away_red_cards": ("AR",),
    "bet365_home_odds": ("B365H",),
    "bet365_draw_odds": ("B365D",),
    "bet365_away_odds": ("B365A",),
    "bet365_over_2_5_odds": ("B365>2.5",),
    "bet365_under_2_5_odds": ("B365<2.5",),
    "bet365_closing_home_odds": ("B365CH",),
    "bet365_closing_draw_odds": ("B365CD",),
    "bet365_closing_away_odds": ("B365CA",),
    "bet365_closing_over_2_5_odds": ("B365C>2.5",),
    "bet365_closing_under_2_5_odds": ("B365C<2.5",),
}

_INTEGER_FIELDS = {
    "full_time_home_goals",
    "full_time_away_goals",
    "half_time_home_goals",
    "half_time_away_goals",
    "home_shots",
    "away_shots",
    "home_shots_on_target",
    "away_shots_on_target",
    "home_fouls",
    "away_fouls",
    "home_corners",
    "away_corners",
    "home_yellow_cards",
    "away_yellow_cards",
    "home_red_cards",
    "away_red_cards",
}

_FLOAT_FIELDS = {
    "home_xg",
    "away_xg",
    "bet365_home_odds",
    "bet365_draw_odds",
    "bet365_away_odds",
    "bet365_over_2_5_odds",
    "bet365_under_2_5_odds",
    "bet365_closing_home_odds",
    "bet365_closing_draw_odds",
    "bet365_closing_away_odds",
    "bet365_closing_over_2_5_odds",
    "bet365_closing_under_2_5_odds",
}


def season_years(folder: str) -> tuple[int, int]:
    """Convert football-data's four-digit folder (`2627`) to calendar years."""
    if len(folder) != 4 or not folder.isdigit():
        raise ValueError(f"invalid season folder: {folder!r}")
    start_suffix = int(folder[:2])
    end_suffix = int(folder[2:])
    start_year = 1900 + start_suffix if start_suffix >= 90 else 2000 + start_suffix
    end_year = 1900 + end_suffix if end_suffix >= 90 else 2000 + end_suffix
    return start_year, end_year


def season_label(folder: str) -> str:
    """Convert football-data's four-digit folder (`2627`) to a display season."""
    start_year, end_year = season_years(folder)
    return f"{start_year}/{end_year % 100:02d}"


def discover_premier_league_csvs(html: str, index_url: str = ENGLAND_INDEX_URL) -> list[SeasonCsv]:
    """Discover every Premier League CSV linked by the England results index."""
    seasons: list[SeasonCsv] = []
    seen: set[str] = set()
    for match in _CSV_HREF_PATTERN.finditer(html):
        folder = match.group("folder")
        if folder in seen:
            continue
        seen.add(folder)
        seasons.append(
            SeasonCsv(
                folder=folder,
                label=season_label(folder),
                url=urljoin(index_url, match.group("href")),
            )
        )
    return seasons


def fetch_text(url: str, timeout: float = 30.0) -> str:
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=timeout) as response:
        charset = response.headers.get_content_charset() or "utf-8"
        return response.read().decode(charset, errors="replace")


def fetch_bytes(url: str, timeout: float = 30.0) -> bytes:
    request = Request(url, headers={"User-Agent": USER_AGENT})
    with urlopen(request, timeout=timeout) as response:
        return response.read()


def _parse_int(value: str) -> int | None:
    value = value.strip()
    if not value:
        return None
    try:
        return int(value)
    except ValueError:
        return None


def _parse_float(value: str) -> float | None:
    value = value.strip()
    if not value:
        return None
    try:
        return float(value)
    except ValueError:
        return None


def parse_match_date(value: str) -> str | None:
    """Parse football-data dates in either four-digit or two-digit year format."""
    value = value.strip()
    for date_format in ("%d/%m/%Y", "%d/%m/%y"):
        try:
            return datetime.strptime(value, date_format).date().isoformat()
        except ValueError:
            pass
    return None


def parse_csv_text(text: str) -> tuple[tuple[str, ...], list[CsvMatchRow], int]:
    """Parse one season CSV, preserving original row values and skipping blank rows."""
    reader = csv.reader(io.StringIO(text.lstrip("\ufeff")))
    try:
        raw_headers = next(reader)
    except StopIteration as exc:
        raise ValueError("CSV has no header row") from exc

    headers = tuple(header.strip() for header in raw_headers)
    rows: list[CsvMatchRow] = []
    skipped_rows = 0

    for row_number, values in enumerate(reader, start=2):
        if not values or all(not value.strip() for value in values):
            skipped_rows += 1
            continue

        raw_values = tuple(values)
        clean_values = tuple(value.strip() for value in values)
        fields: dict[str, str] = {}
        for index, header in enumerate(headers):
            if not header or header in fields or index >= len(clean_values):
                continue
            fields[header] = clean_values[index]

        required = ("Div", "Date", "HomeTeam", "AwayTeam")
        if any(not fields.get(column) for column in required):
            skipped_rows += 1
            continue

        encoded = json.dumps(raw_values, ensure_ascii=False, separators=(",", ":")).encode()
        rows.append(
            CsvMatchRow(
                row_number=row_number,
                values=raw_values,
                fields=fields,
                row_hash=hashlib.sha256(encoded).hexdigest(),
            )
        )

    return headers, rows, skipped_rows


def parse_csv_bytes(content: bytes) -> tuple[tuple[str, ...], list[CsvMatchRow], int]:
    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        # Older football-data CSVs contain Windows-1252 bytes such as non-breaking spaces.
        text = content.decode("cp1252")
    return parse_csv_text(text)


def normalize_match(row: CsvMatchRow) -> NormalizedMatch:
    """Project stable, queryable fields from a row while retaining its raw payload."""
    normalized: NormalizedMatch = {}
    for output_field, source_columns in _CORE_COLUMNS.items():
        raw_value = ""
        for source_column in source_columns:
            raw_value = row.fields.get(source_column, "")
            if raw_value:
                break

        if output_field == "match_date":
            normalized[output_field] = parse_match_date(raw_value)
        elif output_field in _INTEGER_FIELDS:
            normalized[output_field] = _parse_int(raw_value)
        elif output_field in _FLOAT_FIELDS:
            normalized[output_field] = _parse_float(raw_value)
        else:
            normalized[output_field] = raw_value or None

    date_part = normalized["match_date"] or f"row-{row.row_number}"
    home_team = normalized["home_team"] or "unknown-home"
    away_team = normalized["away_team"] or "unknown-away"
    normalized["match_key"] = f"{date_part}|{home_team.casefold()}|{away_team.casefold()}"
    normalized["raw_json"] = json.dumps(row.fields, ensure_ascii=False, separators=(",", ":"))
    return normalized


def load_season_csv(season: SeasonCsv, timeout: float = 30.0) -> SeasonData:
    content = fetch_bytes(season.url, timeout=timeout)
    headers, rows, skipped_rows = parse_csv_bytes(content)
    return SeasonData(
        season=season,
        headers=headers,
        rows=rows,
        source_sha256=hashlib.sha256(content).hexdigest(),
        source_bytes=len(content),
        skipped_rows=skipped_rows,
    )


def load_all_seasons(
    seasons: list[SeasonCsv], timeout: float = 30.0, workers: int = 4
) -> list[SeasonData]:
    """Download and parse seasons in stable index order."""
    if not seasons:
        return []
    max_workers = max(1, min(workers, len(seasons)))
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        loaded = list(executor.map(lambda season: load_season_csv(season, timeout), seasons))
    return loaded


def utc_now_iso() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")
