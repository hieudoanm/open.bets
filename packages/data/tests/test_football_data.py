import json

from open_bets_data.football_data import (
    discover_premier_league_csvs,
    normalize_match,
    parse_csv_bytes,
    parse_csv_text,
    parse_match_date,
    season_label,
)


def test_discover_premier_league_csvs() -> None:
    html = """
    <a href="mmz4281/2627/E0.csv">Premier League</a>
    <a href="mmz4281/2526/E0.csv">Premier League</a>
    <a href="mmz4281/2526/E1.csv">Championship</a>
    <a href="mmz4281/9394/E0.csv">Premier League</a>
    """
    seasons = discover_premier_league_csvs(html)
    assert [season.folder for season in seasons] == ["2627", "2526", "9394"]
    assert seasons[0].label == "2026/27"
    assert seasons[-1].label == "1993/94"
    assert seasons[0].url == "https://football-data.co.uk/mmz4281/2627/E0.csv"


def test_season_label_centuries() -> None:
    assert season_label("9394") == "1993/94"
    assert season_label("9900") == "1999/00"
    assert season_label("0001") == "2000/01"
    assert season_label("2627") == "2026/27"


def test_parse_match_date_formats() -> None:
    assert parse_match_date("14/08/93") == "1993-08-14"
    assert parse_match_date("21/08/2026") == "2026-08-21"
    assert parse_match_date("") is None


def test_parse_and_normalize_modern_match_row() -> None:
    csv_text = "\n".join(
        [
            "Div,Date,Time,HomeTeam,AwayTeam,FTHG,FTAG,FTR,HC,AC,B365H,B365D,B365A,B365C>2.5,B365C<2.5",
            "E0,21/08/2026,20:00,Arsenal,Coventry,3,0,H,8,2,1.2,7,13,1.9,1.9",
        ]
    )
    headers, rows, skipped = parse_csv_text(csv_text)
    assert headers[0] == "Div"
    assert skipped == 0
    assert len(rows) == 1

    normalized = normalize_match(rows[0])
    assert normalized["match_date"] == "2026-08-21"
    assert normalized["home_team"] == "Arsenal"
    assert normalized["full_time_home_goals"] == 3
    assert normalized["home_corners"] == 8
    assert normalized["away_corners"] == 2
    assert normalized["bet365_home_odds"] == 1.2
    assert normalized["bet365_closing_over_2_5_odds"] == 1.9
    raw = json.loads(normalized["raw_json"])
    assert raw["B365C<2.5"] == "1.9"


def test_parse_legacy_short_rows_and_blank_rows() -> None:
    csv_text = "\n".join(
        [
            "Div,Date,HomeTeam,AwayTeam,FTHG,FTAG,FTR,,,",
            "E0,14/08/93,Arsenal,Coventry,0,3,A",
            ",,,,,,,,,",
        ]
    )
    headers, rows, skipped = parse_csv_text(csv_text)
    assert len(headers) == 10
    assert len(rows) == 1
    assert skipped == 1
    normalized = normalize_match(rows[0])
    assert normalized["match_date"] == "1993-08-14"
    assert normalized["full_time_result"] == "A"
    assert normalized["home_corners"] is None


def test_cp1252_legacy_csv_bytes_decode_without_replacement_characters() -> None:
    content = (
        "Div,Date,HomeTeam,AwayTeam,FTHG,FTAG,FTR,Referee\n"
        "E0,23/04/05,Aston Villa,Bolton,1,1,D,\xa0U Rennie\n"
    ).encode("cp1252")
    _, rows, _ = parse_csv_bytes(content)
    normalized = normalize_match(rows[0])
    assert normalized["referee"] == "U Rennie"
    assert "\ufffd" not in normalized["raw_json"]


def test_raw_values_preserve_source_spacing_while_fields_are_trimmed() -> None:
    csv_text = "\n".join(
        [
            "Div,Date,HomeTeam,AwayTeam,FTHG,FTAG,FTR,Referee",
            "E0,23/04/05,Aston Villa,Bolton,1,1,D,  U Rennie  ",
        ]
    )
    _, rows, _ = parse_csv_text(csv_text)
    assert rows[0].values[-1] == "  U Rennie  "
    assert rows[0].fields["Referee"] == "U Rennie"
    assert normalize_match(rows[0])["referee"] == "U Rennie"
