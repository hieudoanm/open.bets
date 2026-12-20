from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class SeasonCsv:
    """A Premier League CSV linked from football-data.co.uk/englandm.php."""

    folder: str
    label: str
    url: str


@dataclass(frozen=True, slots=True)
class CsvMatchRow:
    """One valid match row, preserving the exact CSV values by position."""

    row_number: int
    values: tuple[str, ...]
    fields: dict[str, str]
    row_hash: str


@dataclass(slots=True)
class SeasonData:
    """Parsed CSV contents for one season."""

    season: SeasonCsv
    headers: tuple[str, ...]
    rows: list[CsvMatchRow]
    source_sha256: str
    source_bytes: int
    skipped_rows: int


NormalizedMatch = dict[str, Any]
