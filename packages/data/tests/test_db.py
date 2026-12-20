import hashlib
import json
import sqlite3
from pathlib import Path

from open_bets_data.db import build_database, inspect_database
from open_bets_data.football_data import parse_csv_text
from open_bets_data.models import SeasonCsv, SeasonData


def make_season_data() -> SeasonData:
    csv_text = "\n".join(
        [
            "Div,Date,HomeTeam,AwayTeam,FTHG,FTAG,FTR,HC,AC",
            "E0,14/08/93,Arsenal,Coventry,0,3,A,4,7",
        ]
    ).encode()
    headers, rows, skipped = parse_csv_text(csv_text.decode())
    return SeasonData(
        season=SeasonCsv(
            folder="9394",
            label="1993/94",
            url="https://football-data.co.uk/mmz4281/9394/E0.csv",
        ),
        headers=headers,
        rows=rows,
        source_sha256=hashlib.sha256(csv_text).hexdigest(),
        source_bytes=len(csv_text),
        skipped_rows=skipped,
    )


def test_build_database_preserves_normalized_and_raw_rows(tmp_path: Path) -> None:
    output = tmp_path / "premier-league.sqlite"
    result = build_database(
        [make_season_data()], output, "https://football-data.co.uk/englandm.php"
    )
    assert result["season_count"] == 1
    assert result["match_count"] == 1
    assert output.exists()

    connection = sqlite3.connect(output)
    connection.row_factory = sqlite3.Row
    match = connection.execute("SELECT * FROM matches").fetchone()
    assert match["season_folder"] == "9394"
    assert match["home_corners"] == 4
    assert match["away_corners"] == 7
    assert json.loads(match["raw_json"])["HomeTeam"] == "Arsenal"

    raw = connection.execute("SELECT * FROM raw_rows").fetchone()
    assert json.loads(raw["values_json"])[2] == "Arsenal"
    assert connection.execute("PRAGMA user_version").fetchone()[0] == 1
    connection.close()


def test_inspect_database(tmp_path: Path) -> None:
    output = tmp_path / "premier-league.sqlite"
    build_database([make_season_data()], output, "https://football-data.co.uk/englandm.php")
    summary = inspect_database(output)
    assert summary["table_counts"]["matches"] == 1
    assert summary["table_counts"]["seasons"] == 1
    assert summary["seasons"][0]["season_label"] == "1993/94"
    assert summary["seasons"][0]["start_year"] == 1993
    assert summary["metadata"]["schema_version"] == "1"
