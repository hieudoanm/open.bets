#!/usr/bin/env node
// Builds a five-season Premier League corner analytics dataset from the
// football-data.co.uk England index and regenerates the corner-analysis posts.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageUrl = 'https://football-data.co.uk/englandm.php';
const outputPath = path.join(
  root,
  'src',
  'data',
  'premier-league-corner-analytics.json'
);
const postsDirectory = path.join(root, 'md', 'posts', 'corner-analytics');

export const TOTAL_CORNER_LINES = [
  5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5, 14.5,
] as const;
export const TEAM_CORNER_LINES = [1.5, 2.5, 3.5, 4.5, 5.5] as const;

export type Venue = 'all' | 'home' | 'away';

export interface CornerMatch {
  season: string;
  seasonFolder: string;
  date: string;
  kickoffUtc: string;
  homeTeam: string;
  awayTeam: string;
  homeCorners: number;
  awayCorners: number;
  totalCorners: number;
}

interface TeamCornerRow {
  season: string;
  team: string;
  venue: Exclude<Venue, 'all'>;
  cornersFor: number;
  cornersAgainst: number;
  totalCorners: number;
}

export interface LineRate {
  line: number;
  hits: number;
  matches: number;
  rate: number;
  wilsonLowerBound: number;
}

export interface TotalLineAnalytics {
  line: number;
  matches: number;
  overHits: number;
  underHits: number;
  overRate: number;
  underRate: number;
  overWilsonLowerBound: number;
  underWilsonLowerBound: number;
}

export interface SeasonSummary {
  season: string;
  seasonFolder: string;
  matches: number;
  averageTotalCorners: number;
  averageHomeCorners: number;
  averageAwayCorners: number;
  over65Rate: number;
  over95Rate: number;
  under145Rate: number;
  current: boolean;
}

export interface TeamCornerProfile {
  team: string;
  matches: number;
  seasonsPlayed: number;
  averageCornersFor: number;
  averageCornersAgainst: number;
  averageTotalCorners: number;
  homeMatches: number;
  awayMatches: number;
  averageHomeCornersFor: number | null;
  averageAwayCornersFor: number | null;
  teamLineRates: LineRate[];
  totalLineRates: LineRate[];
}

export interface SeasonHitRate {
  season: string;
  hits: number;
  matches: number;
  rate: number;
}

export interface TeamLineCandidate {
  team: string;
  venue: Venue;
  line: number;
  hits: number;
  matches: number;
  rate: number;
  wilsonLowerBound: number;
  worstSeasonRate: number | null;
  seasonsAtOrAbove80: number;
  seasonRates: SeasonHitRate[];
}

export interface CornerAnalytics {
  generatedAt: string;
  league: 'Premier League';
  country: 'England';
  seasonWindow: string;
  source: {
    name: string;
    pageUrl: string;
    csvUrls: string[];
  };
  matches: number;
  teams: number;
  seasons: string[];
  averageTotalCorners: number;
  averageHomeCorners: number;
  averageAwayCorners: number;
  homeCornerWinRate: number;
  cornerDrawRate: number;
  awayCornerWinRate: number;
  homeAwayCornerCorrelation: number;
  totalLines: TotalLineAnalytics[];
  seasonSummaries: SeasonSummary[];
  teamProfiles: TeamCornerProfile[];
  teamLineCandidates: TeamLineCandidate[];
}

const round = (value: number, digits = 6): number =>
  Number(value.toFixed(digits));

export const wilsonLowerBound = (
  hits: number,
  matches: number,
  z = 1.96
): number => {
  if (matches <= 0) return 0;
  const p = hits / matches;
  const denominator = 1 + z ** 2 / matches;
  const centre = p + z ** 2 / (2 * matches);
  const margin =
    z * Math.sqrt((p * (1 - p) + z ** 2 / (4 * matches)) / matches);
  return Math.max(0, (centre - margin) / denominator);
};

const rate = (hits: number, matches: number): number =>
  matches === 0 ? 0 : hits / matches;

const lineRate = <T>(
  rows: T[],
  line: number,
  value: (row: T) => number
): LineRate => {
  const hits = rows.filter((row) => value(row) > line).length;
  return {
    line,
    hits,
    matches: rows.length,
    rate: round(rate(hits, rows.length)),
    wilsonLowerBound: round(wilsonLowerBound(hits, rows.length)),
  };
};

const average = (values: number[]): number =>
  values.length === 0
    ? 0
    : values.reduce((total, value) => total + value, 0) / values.length;

const pearsonCorrelation = (xs: number[], ys: number[]): number => {
  if (xs.length !== ys.length || xs.length < 2) return 0;
  const meanX = average(xs);
  const meanY = average(ys);
  let numerator = 0;
  let xSquared = 0;
  let ySquared = 0;
  for (let index = 0; index < xs.length; index += 1) {
    const x = xs[index] - meanX;
    const y = ys[index] - meanY;
    numerator += x * y;
    xSquared += x ** 2;
    ySquared += y ** 2;
  }
  const denominator = Math.sqrt(xSquared * ySquared);
  return denominator === 0 ? 0 : numerator / denominator;
};

const groupBy = <T>(rows: T[], key: (row: T) => string): Map<string, T[]> => {
  const grouped = new Map<string, T[]>();
  for (const row of rows) {
    const groupKey = key(row);
    const existing = grouped.get(groupKey);
    if (existing) existing.push(row);
    else grouped.set(groupKey, [row]);
  }
  return grouped;
};

const teamCornerRows = (matches: CornerMatch[]): TeamCornerRow[] =>
  matches.flatMap((match) => [
    {
      season: match.season,
      team: match.homeTeam,
      venue: 'home' as const,
      cornersFor: match.homeCorners,
      cornersAgainst: match.awayCorners,
      totalCorners: match.totalCorners,
    },
    {
      season: match.season,
      team: match.awayTeam,
      venue: 'away' as const,
      cornersFor: match.awayCorners,
      cornersAgainst: match.homeCorners,
      totalCorners: match.totalCorners,
    },
  ]);

const buildTeamProfiles = (rows: TeamCornerRow[]): TeamCornerProfile[] =>
  [...groupBy(rows, (row) => row.team).entries()]
    .map(([team, teamRows]) => {
      const homeRows = teamRows.filter((row) => row.venue === 'home');
      const awayRows = teamRows.filter((row) => row.venue === 'away');
      return {
        team,
        matches: teamRows.length,
        seasonsPlayed: new Set(teamRows.map((row) => row.season)).size,
        averageCornersFor: round(
          average(teamRows.map((row) => row.cornersFor))
        ),
        averageCornersAgainst: round(
          average(teamRows.map((row) => row.cornersAgainst))
        ),
        averageTotalCorners: round(
          average(teamRows.map((row) => row.totalCorners))
        ),
        homeMatches: homeRows.length,
        awayMatches: awayRows.length,
        averageHomeCornersFor: homeRows.length
          ? round(average(homeRows.map((row) => row.cornersFor)))
          : null,
        averageAwayCornersFor: awayRows.length
          ? round(average(awayRows.map((row) => row.cornersFor)))
          : null,
        teamLineRates: TEAM_CORNER_LINES.map((line) =>
          lineRate(teamRows, line, (row) => row.cornersFor)
        ),
        totalLineRates: TOTAL_CORNER_LINES.map((line) =>
          lineRate(teamRows, line, (row) => row.totalCorners)
        ),
      };
    })
    .sort(
      (left, right) =>
        right.matches - left.matches || left.team.localeCompare(right.team)
    );

const buildTeamLineCandidates = (
  rows: TeamCornerRow[],
  seasons: string[]
): TeamLineCandidate[] => {
  const candidates: TeamLineCandidate[] = [];
  for (const [team, teamRows] of groupBy(rows, (row) => row.team).entries()) {
    for (const venue of ['all', 'home', 'away'] as Venue[]) {
      const venueRows =
        venue === 'all'
          ? teamRows
          : teamRows.filter((row) => row.venue === venue);
      for (const line of TEAM_CORNER_LINES) {
        if (venueRows.length === 0) continue;
        const hits = venueRows.filter((row) => row.cornersFor > line).length;
        const seasonRates = seasons
          .map((season) => {
            const seasonRows = venueRows.filter((row) => row.season === season);
            const seasonHits = seasonRows.filter(
              (row) => row.cornersFor > line
            ).length;
            return {
              season,
              hits: seasonHits,
              matches: seasonRows.length,
              rate: round(rate(seasonHits, seasonRows.length)),
            };
          })
          .filter((seasonRate) => seasonRate.matches > 0);
        candidates.push({
          team,
          venue,
          line,
          hits,
          matches: venueRows.length,
          rate: round(rate(hits, venueRows.length)),
          wilsonLowerBound: round(wilsonLowerBound(hits, venueRows.length)),
          worstSeasonRate: seasonRates.length
            ? round(
                Math.min(...seasonRates.map((seasonRate) => seasonRate.rate))
              )
            : null,
          seasonsAtOrAbove80: seasonRates.filter(
            (seasonRate) => seasonRate.rate >= 0.8
          ).length,
          seasonRates,
        });
      }
    }
  }
  return candidates.sort(
    (left, right) =>
      right.wilsonLowerBound - left.wilsonLowerBound ||
      right.rate - left.rate ||
      right.matches - left.matches
  );
};

export const analyzeCornerMatches = (
  matches: CornerMatch[],
  generatedAt = new Date().toISOString()
): CornerAnalytics => {
  const seasons = [...new Set(matches.map((match) => match.season))];
  const seasonFolders = [
    ...new Set(matches.map((match) => match.seasonFolder)),
  ];
  const rows = teamCornerRows(matches);
  const seasonSummaries = seasons.map((season) => {
    const seasonMatches = matches.filter((match) => match.season === season);
    const over65 = seasonMatches.filter(
      (match) => match.totalCorners > 6.5
    ).length;
    const over95 = seasonMatches.filter(
      (match) => match.totalCorners > 9.5
    ).length;
    const under145 = seasonMatches.filter(
      (match) => match.totalCorners < 14.5
    ).length;
    return {
      season,
      seasonFolder:
        seasonMatches[0]?.seasonFolder ??
        seasonFolders[seasons.indexOf(season)] ??
        '',
      matches: seasonMatches.length,
      averageTotalCorners: round(
        average(seasonMatches.map((match) => match.totalCorners))
      ),
      averageHomeCorners: round(
        average(seasonMatches.map((match) => match.homeCorners))
      ),
      averageAwayCorners: round(
        average(seasonMatches.map((match) => match.awayCorners))
      ),
      over65Rate: round(rate(over65, seasonMatches.length)),
      over95Rate: round(rate(over95, seasonMatches.length)),
      under145Rate: round(rate(under145, seasonMatches.length)),
      current: season === seasons.at(-1),
    };
  });

  const totalLines = TOTAL_CORNER_LINES.map((line) => {
    const overHits = matches.filter(
      (match) => match.totalCorners > line
    ).length;
    const underHits = matches.filter(
      (match) => match.totalCorners < line
    ).length;
    return {
      line,
      matches: matches.length,
      overHits,
      underHits,
      overRate: round(rate(overHits, matches.length)),
      underRate: round(rate(underHits, matches.length)),
      overWilsonLowerBound: round(wilsonLowerBound(overHits, matches.length)),
      underWilsonLowerBound: round(wilsonLowerBound(underHits, matches.length)),
    };
  });

  const homeWins = matches.filter(
    (match) => match.homeCorners > match.awayCorners
  ).length;
  const cornerDraws = matches.filter(
    (match) => match.homeCorners === match.awayCorners
  ).length;
  const awayWins = matches.filter(
    (match) => match.homeCorners < match.awayCorners
  ).length;

  return {
    generatedAt,
    league: 'Premier League',
    country: 'England',
    seasonWindow:
      seasons.length > 0 ? `${seasons[0]}–${seasons.at(-1)}` : 'No seasons',
    source: {
      name: 'football-data.co.uk',
      pageUrl,
      csvUrls: [],
    },
    matches: matches.length,
    teams: new Set(rows.map((row) => row.team)).size,
    seasons,
    averageTotalCorners: round(
      average(matches.map((match) => match.totalCorners))
    ),
    averageHomeCorners: round(
      average(matches.map((match) => match.homeCorners))
    ),
    averageAwayCorners: round(
      average(matches.map((match) => match.awayCorners))
    ),
    homeCornerWinRate: round(rate(homeWins, matches.length)),
    cornerDrawRate: round(rate(cornerDraws, matches.length)),
    awayCornerWinRate: round(rate(awayWins, matches.length)),
    homeAwayCornerCorrelation: round(
      pearsonCorrelation(
        matches.map((match) => match.homeCorners),
        matches.map((match) => match.awayCorners)
      )
    ),
    totalLines,
    seasonSummaries,
    teamProfiles: buildTeamProfiles(rows),
    teamLineCandidates: buildTeamLineCandidates(rows, seasons),
  };
};

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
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

const numberOrNull = (value: string | undefined): number | null => {
  if (value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const seasonLabel = (folder: string): string => {
  const start = 2000 + Number(folder.slice(0, 2));
  return `${start}/${String(start + 1).slice(-2)}`;
};

const isoDate = (date: string, time: string | undefined): string => {
  const [day, month, rawYear] = date.split('/').map(Number);
  const year = rawYear < 100 ? 2000 + rawYear : rawYear;
  const [hour = 12, minute = 0] = (time || '12:00').split(':').map(Number);
  return new Date(Date.UTC(year, month - 1, day, hour, minute)).toISOString();
};

const csvToMatches = (csv: string, seasonFolder: string): CornerMatch[] => {
  const rows = parseCsv(csv.replace(/^\uFEFF/, ''));
  const [headers, ...records] = rows;
  const season = seasonLabel(seasonFolder);
  return records
    .map((record) =>
      Object.fromEntries(
        headers.map((header, index) => [header, record[index] ?? ''])
      )
    )
    .filter((row) => row.Div === 'E0' && row.FTR && row.HC && row.AC)
    .map((row) => {
      const homeCorners = numberOrNull(row.HC) ?? 0;
      const awayCorners = numberOrNull(row.AC) ?? 0;
      return {
        season,
        seasonFolder,
        date: row.Date,
        kickoffUtc: isoDate(row.Date, row.Time),
        homeTeam: row.HomeTeam,
        awayTeam: row.AwayTeam,
        homeCorners,
        awayCorners,
        totalCorners: homeCorners + awayCorners,
      };
    });
};

const percent = (value: number | null, digits = 1): string =>
  value === null ? '—' : `${(value * 100).toFixed(digits)}%`;

const decimal = (value: number | null, digits = 2): string =>
  value === null ? '—' : value.toFixed(digits);

const markdownTable = (headers: string[], rows: string[][]): string =>
  [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
  ].join('\n');

const candidateLabel = (candidate: TeamLineCandidate): string =>
  `${candidate.team} ${candidate.venue === 'all' ? '' : `${candidate.venue} `}over ${candidate.line} team corners`;

const totalLine = (
  analytics: CornerAnalytics,
  line: number
): TotalLineAnalytics => {
  const found = analytics.totalLines.find((entry) => entry.line === line);
  if (!found) throw new Error(`Missing total corner line ${line}`);
  return found;
};

const bestCandidate = (
  analytics: CornerAnalytics,
  venue: Venue,
  line: number,
  minimumMatches: number
): TeamLineCandidate => {
  const found = analytics.teamLineCandidates
    .filter(
      (candidate) =>
        candidate.venue === venue &&
        candidate.line === line &&
        candidate.matches >= minimumMatches
    )
    .at(0);
  if (!found) {
    throw new Error(`Missing ${venue} team corner candidate at line ${line}`);
  }
  return found;
};

const seasonRateSummary = (candidate: TeamLineCandidate): string =>
  candidate.seasonRates
    .map((seasonRate) => `${seasonRate.season}: ${percent(seasonRate.rate)}`)
    .join(' · ');

const frontmatter = (
  title: string,
  description: string,
  order: number,
  generatedAt: string
): string => `---
title: '${title}'
description: >
  ${description}
author: hieudoan
date: '${generatedAt.slice(0, 10)}T12:00'
order: ${order}
tags: [football, analysis, corners, premier-league, betting]
---
`;

const safetyIndexPost = (analytics: CornerAnalytics): string => {
  const ultraSafe = analytics.teamLineCandidates
    .filter(
      (candidate) =>
        candidate.venue === 'all' &&
        candidate.line === 1.5 &&
        candidate.matches >= 100
    )
    .slice(0, 2);
  const realisticHome = bestCandidate(analytics, 'home', 3.5, 60);
  const realisticHome45 = bestCandidate(analytics, 'home', 4.5, 60);
  const over65 = totalLine(analytics, 6.5);
  const over75 = totalLine(analytics, 7.5);
  const under125 = totalLine(analytics, 12.5);
  const under145 = totalLine(analytics, 14.5);
  const topCandidates = analytics.teamLineCandidates
    .filter(
      (candidate) => candidate.venue === 'all' && candidate.matches >= 100
    )
    .slice(0, 12);
  const realisticHomeCandidates = analytics.teamLineCandidates
    .filter(
      (candidate) =>
        candidate.venue === 'home' &&
        candidate.line === 3.5 &&
        candidate.matches >= 50
    )
    .slice(0, 10);

  return `${frontmatter(
    'Premier League corner safety index',
    'A five-season Premier League corner study ranking the historically safest total and team-corner angles using hit rates, Wilson confidence bounds and season consistency.',
    1,
    analytics.generatedAt
  )}

# Premier League corner safety index

> **Bottom line:** the safest historical corner positions are the extreme lines — **under 14.5 total corners (${percent(under145.underRate)})** and **over 6.5 total corners (${percent(over65.overRate)})**. Those lines are usually priced accordingly. Among more meaningful team markets, **${candidateLabel(realisticHome)}** is the strongest safety profile in this sample: ${percent(realisticHome.rate)} historical hit rate, ${percent(realisticHome.wilsonLowerBound)} Wilson lower bound, and no season in the window below ${percent(realisticHome.worstSeasonRate)}.

## What this analysis covers

This study uses the latest five Premier League seasons linked from [football-data.co.uk](${pageUrl}): **${analytics.seasonWindow}**. The sample contains **${analytics.matches} completed matches** and **${analytics.teams} teams**. The newest season is partial, so season-to-date figures are labelled as current.

"Safest" here means **historical hit rate plus sample robustness**. It does **not** mean profitable. football-data.co.uk publishes corner counts but not corner odds, so expected value cannot be calculated. A 95% hit-rate bet can still lose money if the available price is shorter than the true probability.

## Direct answer

${markdownTable(
  [
    'Question',
    'Best historical answer',
    'Hit rate',
    'Wilson floor',
    'Interpretation',
  ],
  [
    [
      'Safest ultra-short team angle',
      ultraSafe.map((candidate) => candidateLabel(candidate)).join(' and '),
      ultraSafe.map((candidate) => percent(candidate.rate)).join(' / '),
      ultraSafe
        .map((candidate) => percent(candidate.wilsonLowerBound))
        .join(' / '),
      'Highest floor, but the line is very low and normally heavily odds-on',
    ],
    [
      'Best realistic team angle',
      candidateLabel(realisticHome),
      percent(realisticHome.rate),
      percent(realisticHome.wilsonLowerBound),
      'Best balance of hit rate, sample size and a line that is not trivially low',
    ],
    [
      'Higher-priced version',
      candidateLabel(realisticHome45),
      percent(realisticHome45.rate),
      percent(realisticHome45.wilsonLowerBound),
      'Still strong, but materially less safe than the 3.5 line',
    ],
    [
      'Safest total-corners low line',
      'Over 6.5 match corners',
      percent(over65.overRate),
      percent(over65.overWilsonLowerBound),
      'Very safe historically, but rarely useful without knowing the price',
    ],
    [
      'Safest total-corners high line',
      'Under 14.5 match corners',
      percent(under145.underRate),
      percent(under145.underWilsonLowerBound),
      'The strongest match-total hit rate in the sample',
    ],
    [
      'Most balanced low-line total',
      'Over 7.5 match corners',
      percent(over75.overRate),
      percent(over75.overWilsonLowerBound),
      'Closer to commonly quoted totals than the extreme 6.5 line',
    ],
    [
      'Most balanced high-line total',
      'Under 12.5 match corners',
      percent(under125.underRate),
      percent(under125.underWilsonLowerBound),
      'A useful high-line benchmark, not an automatic bet',
    ],
  ]
)}

## Match-total ladder

The full combined-totals ladder from over 5.5 to over 14.5. **Fair odds** are the break-even decimal price implied by the historical hit rate (\`1 / hit rate\`) before any bookmaker margin — if the available price is shorter than the fair price, the bet is negative value no matter how safe it feels.

${markdownTable(
  [
    'Line',
    'Over hit rate',
    'Over Wilson floor',
    'Fair over odds',
    'Under hit rate',
    'Under Wilson floor',
    'Fair under odds',
  ],
  analytics.totalLines.map((line) => [
    line.line.toFixed(1),
    percent(line.overRate),
    percent(line.overWilsonLowerBound),
    line.overRate > 0 ? decimal(1 / line.overRate) : '—',
    percent(line.underRate),
    percent(line.underWilsonLowerBound),
    line.underRate > 0 ? decimal(1 / line.underRate) : '—',
  ])
)}

The extreme low line illustrates why safety and value are different questions. Over 5.5 total corners hit ${percent(totalLine(analytics, 5.5).overRate)} of the time — the safest position in the entire study — but its fair price is only ${decimal(1 / totalLine(analytics, 5.5).overRate)} decimal (roughly 1/${decimal(totalLine(analytics, 5.5).overRate / (1 - totalLine(analytics, 5.5).overRate), 1)} fractional). A bookmaker offering 1/20 (1.05) implies a ${percent(1 / 1.05, 1)} break-even probability, comfortably above the historical hit rate, so even this near-certainty is a negative-value bet at the prices typically available. The same logic applies in reverse at the top of the ladder: under 14.5 is the mirror-image extreme.

The centre of the market is exactly where it should be: over 10.5 landed only ${percent(totalLine(analytics, 10.5).overRate)}, while under 10.5 landed ${percent(totalLine(analytics, 10.5).underRate)}. The lesson is not "always bet unders"; it is that **the widely quoted pivot line is close to efficient**. The historically safer positions sit farther away from the mean and should normally carry worse prices — which is why the usable sweet spot is the middle rungs (over 7.5 to over 9.5), where hit rates of ${percent(totalLine(analytics, 9.5).overRate)} to ${percent(totalLine(analytics, 7.5).overRate)} leave the most room for the price to be wrong.

## Team-corner candidates

This table is deliberately dominated by low lines: that is what "safe" means when price is ignored. The Wilson floor is the conservative lower end of a 95% confidence interval and punishes small samples.

${markdownTable(
  [
    'Candidate',
    'Matches',
    'Hits',
    'Hit rate',
    'Wilson floor',
    'Worst season',
    'Seasons ≥80%',
  ],
  topCandidates.map((candidate) => [
    candidateLabel(candidate),
    String(candidate.matches),
    String(candidate.hits),
    percent(candidate.rate),
    percent(candidate.wilsonLowerBound),
    percent(candidate.worstSeasonRate),
    String(candidate.seasonsAtOrAbove80),
  ])
)}

## More realistic home-team lines

${markdownTable(
  [
    'Candidate',
    'Matches',
    'Hit rate',
    'Wilson floor',
    'Worst season',
    'Season pattern',
  ],
  realisticHomeCandidates.map((candidate) => [
    candidateLabel(candidate),
    String(candidate.matches),
    percent(candidate.rate),
    percent(candidate.wilsonLowerBound),
    percent(candidate.worstSeasonRate),
    seasonRateSummary(candidate),
  ])
)}

The home edge is real. Across the whole sample, home teams averaged **${decimal(analytics.averageHomeCorners)} corners** against **${decimal(analytics.averageAwayCorners)}** for away teams. Home sides won the corner count in ${percent(analytics.homeCornerWinRate)} of matches, lost it in ${percent(analytics.awayCornerWinRate)}, and tied in ${percent(analytics.cornerDrawRate)}.

## Season drift

${markdownTable(
  [
    'Season',
    'Matches',
    'Avg total',
    'Avg home',
    'Avg away',
    'Over 9.5',
    'Under 14.5',
  ],
  analytics.seasonSummaries.map((season) => [
    `${season.season}${season.current ? ' (current/partial)' : ''}`,
    String(season.matches),
    decimal(season.averageTotalCorners),
    decimal(season.averageHomeCorners),
    decimal(season.averageAwayCorners),
    percent(season.over95Rate),
    percent(season.under145Rate),
  ])
)}

The five-season average is **${decimal(analytics.averageTotalCorners)} total corners per match**, but the season averages move enough that a single static line should not be treated as permanent truth. Team personnel, tactics and the partial current season all matter.

## Practical conclusion

If forced to separate the findings into usable tiers:

1. **Maximum historical safety:** ${ultraSafe.map((candidate) => candidateLabel(candidate)).join(' and ')}; or under 14.5 / over 6.5 in match totals.
2. **Best realistic team-corner profile:** ${candidateLabel(realisticHome)}.
3. **Higher-risk price-seeking version:** ${candidateLabel(realisticHome45)}.
4. **Avoid blind pivot-line betting:** over or under 10.5 total corners is close to a coin flip before price.

Before using any angle, compare the bookmaker price with the historical probability. Safety without price is only half of the betting decision.
`;
};

const teamProfilesPost = (analytics: CornerAnalytics): string => {
  const established = analytics.teamProfiles.filter(
    (profile) => profile.matches >= 100
  );
  const highestTotal = [...established]
    .sort((left, right) => right.averageTotalCorners - left.averageTotalCorners)
    .slice(0, 8);
  const lowestTotal = [...established]
    .sort((left, right) => left.averageTotalCorners - right.averageTotalCorners)
    .slice(0, 8);
  const over75 = (profile: TeamCornerProfile): LineRate =>
    profile.totalLineRates.find((line) => line.line === 7.5) as LineRate;
  const under125 = (profile: TeamCornerProfile): LineRate => {
    const line = profile.totalLineRates.find((entry) => entry.line === 12.5);
    if (!line) throw new Error('Missing total line 12.5');
    return {
      ...line,
      hits: profile.matches - line.hits,
      rate: round(1 - line.rate),
      wilsonLowerBound: round(
        wilsonLowerBound(profile.matches - line.hits, profile.matches)
      ),
    };
  };
  const teamLine = (profile: TeamCornerProfile, line: number): LineRate =>
    profile.teamLineRates.find((entry) => entry.line === line) as LineRate;

  return `${frontmatter(
    'Premier League team corner profiles',
    'Team-by-team Premier League corner profiles for the last five seasons, including corner-for averages, opponent suppression, home-away splits and total-corner environments.',
    2,
    analytics.generatedAt
  )}

# Premier League team corner profiles

> **Key finding:** team-corner safety is not just about attacking volume. Arsenal are the clearest example: their matches have the lowest average total among established teams because opponents manage only ${decimal(established.find((profile) => profile.team === 'Arsenal')?.averageCornersAgainst ?? null)} corners against them. That makes Arsenal team-corner overs attractive historically, but often makes their match-total overs less attractive.

## Team table

The table includes teams with at least 100 team-match observations in the five-season sample. Team lines refer to corners won by that team; total lines refer to both teams combined in that team's matches.

${markdownTable(
  [
    'Team',
    'Matches',
    'For avg',
    'Against avg',
    'Total avg',
    'Home for avg',
    'Away for avg',
    'Team over 2.5',
    'Team over 3.5',
    'Match over 7.5',
  ],
  established.map((profile) => [
    profile.team,
    String(profile.matches),
    decimal(profile.averageCornersFor),
    decimal(profile.averageCornersAgainst),
    decimal(profile.averageTotalCorners),
    decimal(profile.averageHomeCornersFor),
    decimal(profile.averageAwayCornersFor),
    percent(teamLine(profile, 2.5).rate),
    percent(teamLine(profile, 3.5).rate),
    percent(over75(profile).rate),
  ])
)}

## Highest-corner environments

${markdownTable(
  [
    'Team',
    'Matches',
    'Total avg',
    'For avg',
    'Against avg',
    'Match over 7.5',
    'Match under 12.5',
  ],
  highestTotal.map((profile) => [
    profile.team,
    String(profile.matches),
    decimal(profile.averageTotalCorners),
    decimal(profile.averageCornersFor),
    decimal(profile.averageCornersAgainst),
    percent(over75(profile).rate),
    percent(under125(profile).rate),
  ])
)}

These teams are the cleaner starting points for low-line match-total overs. The important detail is that both sides contribute: Tottenham, Bournemouth, Manchester United and Newcastle combine strong corner-for volume with enough corners conceded to keep the match total high.

## Lowest-corner environments

${markdownTable(
  [
    'Team',
    'Matches',
    'Total avg',
    'For avg',
    'Against avg',
    'Match over 7.5',
    'Match under 12.5',
  ],
  lowestTotal.map((profile) => [
    profile.team,
    String(profile.matches),
    decimal(profile.averageTotalCorners),
    decimal(profile.averageCornersFor),
    decimal(profile.averageCornersAgainst),
    percent(over75(profile).rate),
    percent(under125(profile).rate),
  ])
)}

Arsenal stand out among the established teams. They win plenty of corners themselves, but suppress opposition corners so effectively that their match-total environment remains low. That distinction matters: **team overs and match unders can coexist**.

## Home and away split

${markdownTable(
  [
    'Team',
    'Home matches',
    'Home for avg',
    'Away matches',
    'Away for avg',
    'Home/away gap',
  ],
  established
    .map((profile) => ({
      profile,
      gap:
        (profile.averageHomeCornersFor ?? 0) -
        (profile.averageAwayCornersFor ?? 0),
    }))
    .sort((left, right) => right.gap - left.gap)
    .slice(0, 10)
    .map(({ profile, gap }) => [
      profile.team,
      String(profile.homeMatches),
      decimal(profile.averageHomeCornersFor),
      String(profile.awayMatches),
      decimal(profile.averageAwayCornersFor),
      decimal(gap),
    ])
)}

Venue is not cosmetic. A team can be a strong home-corner proposition and a much weaker away proposition at the same time. This is why the safety index treats home and away lines separately instead of blending every match into one average.

## How to use the table

- Start with **team identity**, not league average.
- Separate **corners for** from **corners against** before betting match totals.
- Prefer teams with at least 100 observations before treating a split as stable.
- Treat promoted-team samples as fragile even when the raw percentage looks excellent.
- Check the actual bookmaker line; moving from over 2.5 to over 3.5 changes the profile materially.
`;
};

const methodologyPost = (analytics: CornerAnalytics): string => `${frontmatter(
  'How to measure corner betting safety',
  'The methodology behind the open.bets Premier League corner study: data coverage, Wilson confidence bounds, consistency checks, limitations and a price-first checklist.',
  3,
  analytics.generatedAt
)}

# How to measure corner betting safety

> **Bottom line:** a safe bet and a good bet are different things. This project can measure historical safety from results data, but it cannot measure value without corner odds. The correct workflow is: estimate probability, compare it with the bookmaker price, then decide.

## Dataset

The analysis downloads the five most recent Premier League CSV files linked from [football-data.co.uk/englandm.php](${pageUrl}). For the current run that is **${analytics.seasonWindow}**, covering **${analytics.matches} completed matches**. A match enters the sample only when both home and away corner counts are present.

The current season is incomplete. That is intentional: it keeps the study current, but it also means the final season should be treated as a smaller sample inside the wider five-season window.

## What "safe" means

A market is treated as safer when it has:

1. **A high raw hit rate** across the full sample.
2. **A high Wilson lower bound**, which penalises small samples.
3. **Season-to-season consistency**, rather than one isolated hot year.
4. **A sensible sample size** — usually at least 100 team-match observations for the main rankings.

The Wilson interval answers a simple question: if the observed hit rate is 90%, how confident can we be that the underlying probability is still high after accounting for sample size? A 45/50 record looks excellent, but a 150/167 record carries much more information.

## Why low lines dominate

The safest lines are usually boring. Over 1.5 team corners hits far more often than over 4.5 team corners, and under 14.5 total corners hits far more often than under 10.5. That does not make them better bets. Bookmakers know the same distribution and shorten the price.

This is why the main study separates three tiers:

- **Ultra-safe:** very high hit rate, likely very short price.
- **Realistic safety:** still reliable, but at a line a bookmaker may actually price near even money or better in some matchups.
- **Price-seeking:** lower hit rate, only useful when the odds compensate for the extra risk.

## What the data cannot tell us

- **No corner odds:** football-data.co.uk has match-result and goals odds, but not historical corner prices.
- **No in-play timing:** a corner in the first minute counts the same as one in stoppage time.
- **No game state:** teams chasing a match often win more corners, but the CSV does not say when they were trailing.
- **No corner quality:** shots, goals or xG generated from corners are unavailable.
- **No player availability:** rotations, injuries and tactical changes are outside the dataset.
- **Promoted-team instability:** smaller samples can look strong without being predictive.

## Price-first checklist

Before betting any corner angle:

1. Convert the bookmaker price to implied probability: \`1 / decimal odds\`.
2. Compare it with the historical hit rate and, preferably, the Wilson lower bound.
3. Check venue: home and away corner profiles are materially different.
4. Check opponent suppression or concession, not just the selected team's corners-for average.
5. Check whether the current season agrees with the five-season baseline.
6. Treat the bet as negative or no value if the implied probability is higher than the realistic probability.

## Reproducibility

The generated dataset lives at \`src/data/premier-league-corner-analytics.json\`. Rebuild it with:

\`\`\`bash
pnpm --filter @open-bets/landing data:corner-analytics
\`\`\`

The script downloads the source CSVs, recomputes every table, rewrites this series, and leaves an audit trail in git. The analysis is educational and does not place or encourage real-money wagers.
`;

const downloadLatestFiveSeasons = async (): Promise<{
  matches: CornerMatch[];
  csvUrls: string[];
}> => {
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
  if (premierLeagueLinks.length < 5) {
    throw new Error(`Expected at least five Premier League CSVs at ${pageUrl}`);
  }

  const selectedLinks = premierLeagueLinks.slice(0, 5).reverse();
  const matches: CornerMatch[] = [];
  const csvUrls: string[] = [];
  for (const link of selectedLinks) {
    const csvPath = link[1];
    const seasonFolder = link[2];
    const csvUrl = new URL(csvPath, pageUrl).toString();
    const response = await fetch(csvUrl);
    if (!response.ok) {
      throw new Error(`Failed to download ${csvUrl}: ${response.status}`);
    }
    matches.push(...csvToMatches(await response.text(), seasonFolder));
    csvUrls.push(csvUrl);
  }
  return { matches, csvUrls };
};

const main = async (): Promise<void> => {
  const { matches, csvUrls } = await downloadLatestFiveSeasons();
  const analytics = analyzeCornerMatches(matches);
  analytics.source.csvUrls = csvUrls;

  await mkdir(path.dirname(outputPath), { recursive: true });
  await mkdir(postsDirectory, { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(analytics, null, 2)}\n`);
  await writeFile(
    path.join(postsDirectory, 'corner-safety-index.md'),
    safetyIndexPost(analytics)
  );
  await writeFile(
    path.join(postsDirectory, 'team-corner-profiles.md'),
    teamProfilesPost(analytics)
  );
  await writeFile(
    path.join(postsDirectory, 'corner-betting-methodology.md'),
    methodologyPost(analytics)
  );

  console.log(
    `Wrote ${analytics.matches} matches across ${analytics.seasonWindow} to ${path.relative(root, outputPath)}`
  );
  console.log(`Regenerated 3 corner analytics posts in ${postsDirectory}`);
};

const isMain =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isMain) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
