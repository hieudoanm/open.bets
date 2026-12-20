export type MatchResult = 'H' | 'D' | 'A' | null;
export type MatchStatus = 'FT' | 'SCHEDULED';
export type ResultOutcome = 'home' | 'draw' | 'away';
export type TotalOutcome = 'over' | 'under';
export type Market = 'result' | 'total25';

export interface MatchOdds {
  home: number | null;
  draw: number | null;
  away: number | null;
  closingHome: number | null;
  closingDraw: number | null;
  closingAway: number | null;
  over25: number | null;
  under25: number | null;
  closingOver25: number | null;
  closingUnder25: number | null;
}

export interface MatchStats {
  homeExpectedGoals: number | null;
  awayExpectedGoals: number | null;
  homeShots: number | null;
  awayShots: number | null;
  homeShotsOnTarget: number | null;
  awayShotsOnTarget: number | null;
  homeCorners: number | null;
  awayCorners: number | null;
  homeFouls: number | null;
  awayFouls: number | null;
  homeYellowCards: number | null;
  awayYellowCards: number | null;
  homeRedCards: number | null;
  awayRedCards: number | null;
}

export interface FootballMatch {
  id: string;
  date: string;
  time: string;
  kickoffUtc: string;
  homeTeam: string;
  awayTeam: string;
  status: MatchStatus;
  result: MatchResult;
  homeGoals: number | null;
  awayGoals: number | null;
  halfTimeHomeGoals: number | null;
  halfTimeAwayGoals: number | null;
  referee: string | null;
  odds: MatchOdds;
  stats: MatchStats;
}

export interface PremierLeagueData {
  league: string;
  country: string;
  season: string;
  seasonFolder: string;
  source: {
    name: string;
    pageUrl: string;
    csvUrl: string;
    note: string;
  };
  generatedAt: string;
  matches: FootballMatch[];
}

export interface BetSelection {
  matchId: string;
  market: Market;
  outcome: ResultOutcome | TotalOutcome;
  label: string;
  odds: number;
}

export interface Standing {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: Array<'W' | 'D' | 'L'>;
}

export const outcomeLabels: Record<ResultOutcome | TotalOutcome, string> = {
  home: 'Home',
  draw: 'Draw',
  away: 'Away',
  over: 'Over 2.5',
  under: 'Under 2.5',
};

export const resultForOutcome = (
  match: FootballMatch,
  outcome: ResultOutcome
): boolean => {
  if (outcome === 'home') return match.result === 'H';
  if (outcome === 'draw') return match.result === 'D';
  return match.result === 'A';
};

export const oddsForOutcome = (
  match: FootballMatch,
  market: Market,
  outcome: ResultOutcome | TotalOutcome,
  preferClosing = true
): number | null => {
  if (market === 'total25') {
    if (outcome === 'over') {
      return preferClosing
        ? (match.odds.closingOver25 ?? match.odds.over25)
        : match.odds.over25;
    }
    if (outcome === 'under') {
      return preferClosing
        ? (match.odds.closingUnder25 ?? match.odds.under25)
        : match.odds.under25;
    }
    return null;
  }

  if (outcome === 'home') {
    return preferClosing
      ? (match.odds.closingHome ?? match.odds.home)
      : match.odds.home;
  }
  if (outcome === 'draw') {
    return preferClosing
      ? (match.odds.closingDraw ?? match.odds.draw)
      : match.odds.draw;
  }
  if (outcome === 'away') {
    return preferClosing
      ? (match.odds.closingAway ?? match.odds.away)
      : match.odds.away;
  }
  return null;
};

export const combinedOdds = (selections: BetSelection[]): number =>
  selections.reduce((total, selection) => total * selection.odds, 1);

export const potentialReturn = (
  stake: number,
  selections: BetSelection[]
): number => stake * combinedOdds(selections);

export const impliedProbability = (odds: number | null): number | null =>
  odds && odds > 0 ? 1 / odds : null;

export const resultMarketOverround = (match: FootballMatch): number | null => {
  const outcomes = [
    oddsForOutcome(match, 'result', 'home'),
    oddsForOutcome(match, 'result', 'draw'),
    oddsForOutcome(match, 'result', 'away'),
  ];
  const prices = outcomes.filter((odds): odds is number => odds !== null);
  if (prices.length !== 3) return null;
  return prices.reduce((total, odds) => total + 1 / odds, 0);
};

const emptyStanding = (team: string): Standing => ({
  team,
  played: 0,
  won: 0,
  drawn: 0,
  lost: 0,
  goalsFor: 0,
  goalsAgainst: 0,
  goalDifference: 0,
  points: 0,
  form: [],
});

export const buildLeagueTable = (matches: FootballMatch[]): Standing[] => {
  const table = new Map<string, Standing>();
  const ensure = (team: string) => {
    const existing = table.get(team);
    if (existing) return existing;
    const created = emptyStanding(team);
    table.set(team, created);
    return created;
  };

  for (const match of [...matches].sort((a, b) =>
    a.kickoffUtc.localeCompare(b.kickoffUtc)
  )) {
    if (
      match.status !== 'FT' ||
      match.homeGoals === null ||
      match.awayGoals === null
    ) {
      continue;
    }

    const home = ensure(match.homeTeam);
    const away = ensure(match.awayTeam);
    home.played += 1;
    away.played += 1;
    home.goalsFor += match.homeGoals;
    home.goalsAgainst += match.awayGoals;
    away.goalsFor += match.awayGoals;
    away.goalsAgainst += match.homeGoals;

    if (match.homeGoals > match.awayGoals) {
      home.won += 1;
      home.points += 3;
      home.form.push('W');
      away.lost += 1;
      away.form.push('L');
    } else if (match.homeGoals < match.awayGoals) {
      away.won += 1;
      away.points += 3;
      away.form.push('W');
      home.lost += 1;
      home.form.push('L');
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
      home.form.push('D');
      away.form.push('D');
    }
  }

  return [...table.values()]
    .map((standing) => ({
      ...standing,
      goalDifference: standing.goalsFor - standing.goalsAgainst,
      form: standing.form.slice(-5).reverse(),
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor ||
        a.team.localeCompare(b.team)
    );
};

export const leagueSummary = (matches: FootballMatch[]) => {
  const completed = matches.filter(
    (match) =>
      match.status === 'FT' &&
      match.homeGoals !== null &&
      match.awayGoals !== null
  );
  const goals = completed.reduce(
    (total, match) => total + (match.homeGoals ?? 0) + (match.awayGoals ?? 0),
    0
  );
  const homeWins = completed.filter((match) => match.result === 'H').length;
  const draws = completed.filter((match) => match.result === 'D').length;
  const awayWins = completed.filter((match) => match.result === 'A').length;
  const favouritesWon = completed.filter((match) => {
    const home = oddsForOutcome(match, 'result', 'home');
    const draw = oddsForOutcome(match, 'result', 'draw');
    const away = oddsForOutcome(match, 'result', 'away');
    if (!home || !draw || !away) return false;
    const favourite =
      home <= draw && home <= away ? 'home' : away <= draw ? 'away' : 'draw';
    return resultForOutcome(match, favourite);
  }).length;

  return {
    completed: completed.length,
    teams: new Set(
      completed.flatMap((match) => [match.homeTeam, match.awayTeam])
    ).size,
    goals,
    averageGoals: completed.length ? goals / completed.length : 0,
    homeWins,
    draws,
    awayWins,
    favouriteStrikeRate: completed.length
      ? favouritesWon / completed.length
      : 0,
  };
};

export const formatDecimal = (value: number | null, digits = 2): string =>
  value === null ? '—' : value.toFixed(digits);

export const formatPercent = (value: number | null, digits = 0): string =>
  value === null ? '—' : `${(value * 100).toFixed(digits)}%`;
