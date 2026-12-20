#!/usr/bin/env node
// Discovers the current English Premier League CSV linked from
// football-data.co.uk/englandm.php and emits compact JSON for the sportsbook UI.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const requestedSeasonFolder = process.argv[2];
const pageUrl = 'https://football-data.co.uk/englandm.php';

const pageResponse = await fetch(pageUrl);
if (!pageResponse.ok) {
  throw new Error(`Failed to download ${pageUrl}: ${pageResponse.status}`);
}
const pageHtml = await pageResponse.text();
const premierLeagueLinks = [
  ...pageHtml.matchAll(
    /href="(mmz4281\/(\d{4})\/E0\.csv)"[^>]*>Premier League/gi
  ),
];
if (premierLeagueLinks.length === 0) {
  throw new Error(`No Premier League CSV links found at ${pageUrl}`);
}

const selectedLink = requestedSeasonFolder
  ? premierLeagueLinks.find((link) => link[2] === requestedSeasonFolder)
  : premierLeagueLinks[0];
if (!selectedLink) {
  throw new Error(
    `Season ${requestedSeasonFolder} is not linked from ${pageUrl}`
  );
}

const csvPath = selectedLink[1];
const seasonFolder = selectedLink[2];
const seasonStart = 2000 + Number(seasonFolder.slice(0, 2));
const seasonLabel = `${seasonStart}/${seasonStart + 1}`;
const sourceUrl = new URL(csvPath, pageUrl).toString();
const outputPath = path.join(root, 'src', 'data', 'premier-league.json');

function parseCsv(text: string): string[][] {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (quoted) {
      if (char === '"' && next === '"') {
        field += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

const numberOrNull = (value: string | undefined) => {
  if (value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const textOrNull = (value: string | undefined) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function isoDate(date: string, time: string | undefined) {
  const [day, month, year] = date.split('/').map(Number);
  const [hour = 12, minute = 0] = (time || '12:00').split(':').map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour, minute)).toISOString();
}

const response = await fetch(sourceUrl);
if (!response.ok) {
  throw new Error(`Failed to download ${sourceUrl}: ${response.status}`);
}

const rows = parseCsv((await response.text()).replace(/^\uFEFF/, ''));
const [headers, ...records] = rows;

const matches = records
  .map((record) =>
    Object.fromEntries(
      headers.map((header, index) => [header, record[index] ?? ''])
    )
  )
  .filter((row) => row.Div === 'E0' && row.Date && row.HomeTeam && row.AwayTeam)
  .map((row) => {
    const homeGoals = numberOrNull(row.FTHG);
    const awayGoals = numberOrNull(row.FTAG);
    const completed = row.FTR === 'H' || row.FTR === 'D' || row.FTR === 'A';

    return {
      id: `${row.Date.replaceAll('/', '-')}-${slug(row.HomeTeam)}-${slug(row.AwayTeam)}`,
      date: row.Date,
      time: row.Time || '12:00',
      kickoffUtc: isoDate(row.Date, row.Time),
      homeTeam: row.HomeTeam,
      awayTeam: row.AwayTeam,
      status: completed ? 'FT' : 'SCHEDULED',
      result: completed ? row.FTR : null,
      homeGoals,
      awayGoals,
      halfTimeHomeGoals: numberOrNull(row.HTHG),
      halfTimeAwayGoals: numberOrNull(row.HTAG),
      referee: textOrNull(row.Referee),
      odds: {
        home: numberOrNull(row.B365H),
        draw: numberOrNull(row.B365D),
        away: numberOrNull(row.B365A),
        closingHome: numberOrNull(row.B365CH),
        closingDraw: numberOrNull(row.B365CD),
        closingAway: numberOrNull(row.B365CA),
        over25: numberOrNull(row['B365>2.5']),
        under25: numberOrNull(row['B365<2.5']),
        closingOver25: numberOrNull(row['B365C>2.5']),
        closingUnder25: numberOrNull(row['B365C<2.5']),
      },
      stats: {
        homeExpectedGoals: numberOrNull(row.HxG),
        awayExpectedGoals: numberOrNull(row.AxG),
        homeShots: numberOrNull(row.HS),
        awayShots: numberOrNull(row.AS),
        homeShotsOnTarget: numberOrNull(row.HST),
        awayShotsOnTarget: numberOrNull(row.AST),
        homeCorners: numberOrNull(row.HC),
        awayCorners: numberOrNull(row.AC),
        homeFouls: numberOrNull(row.HF),
        awayFouls: numberOrNull(row.AF),
        homeYellowCards: numberOrNull(row.HY),
        awayYellowCards: numberOrNull(row.AY),
        homeRedCards: numberOrNull(row.HR),
        awayRedCards: numberOrNull(row.AR),
      },
    };
  });

const payload = {
  league: 'Premier League',
  country: 'England',
  season: seasonLabel,
  seasonFolder,
  source: {
    name: 'football-data.co.uk',
    pageUrl,
    csvUrl: sourceUrl,
    note: 'Results, match statistics and bookmaker odds are republished for an educational open-source demo with attribution to football-data.co.uk.',
  },
  generatedAt: new Date().toISOString(),
  matches,
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`);
console.log(
  `Wrote ${matches.length} matches to ${path.relative(root, outputPath)}`
);
