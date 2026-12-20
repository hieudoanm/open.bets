import {
  buildLeagueTable,
  combinedOdds,
  formatPercent,
  leagueSummary,
  oddsForOutcome,
  potentialReturn,
  type BetSelection,
  type FootballMatch,
} from '@/lib/betting';

const match = (overrides: Partial<FootballMatch>): FootballMatch => ({
  id: 'm1',
  date: '01/01/2027',
  time: '15:00',
  kickoffUtc: '2027-01-01T15:00:00.000Z',
  homeTeam: 'Home FC',
  awayTeam: 'Away FC',
  status: 'FT',
  result: 'H',
  homeGoals: 2,
  awayGoals: 1,
  halfTimeHomeGoals: 1,
  halfTimeAwayGoals: 0,
  referee: null,
  odds: {
    home: 2,
    draw: 3.5,
    away: 4,
    closingHome: 1.9,
    closingDraw: 3.6,
    closingAway: 4.2,
    over25: 1.8,
    under25: 2,
    closingOver25: 1.75,
    closingUnder25: 2.05,
  },
  stats: {
    homeExpectedGoals: 1.5,
    awayExpectedGoals: 1.1,
    homeShots: 12,
    awayShots: 9,
    homeShotsOnTarget: 5,
    awayShotsOnTarget: 3,
    homeCorners: 6,
    awayCorners: 4,
    homeFouls: 8,
    awayFouls: 10,
    homeYellowCards: 1,
    awayYellowCards: 2,
    homeRedCards: 0,
    awayRedCards: 0,
  },
  ...overrides,
});

describe('betting helpers', () => {
  it('prefers closing odds', () => {
    expect(oddsForOutcome(match({}), 'result', 'home')).toBe(1.9);
    expect(oddsForOutcome(match({}), 'total25', 'over')).toBe(1.75);
  });

  it('calculates accumulator odds and returns', () => {
    const selections: BetSelection[] = [
      {
        matchId: '1',
        market: 'result',
        outcome: 'home',
        label: 'Home',
        odds: 2,
      },
      {
        matchId: '2',
        market: 'total25',
        outcome: 'over',
        label: 'Over 2.5',
        odds: 1.8,
      },
    ];
    expect(combinedOdds(selections)).toBeCloseTo(3.6);
    expect(potentialReturn(10, selections)).toBeCloseTo(36);
  });

  it('builds a sorted league table with form', () => {
    const table = buildLeagueTable([
      match({
        id: '2',
        kickoffUtc: '2027-01-02T15:00:00.000Z',
        result: 'A',
        homeGoals: 0,
        awayGoals: 3,
      }),
      match({ id: '1' }),
    ]);
    expect(table[0]).toMatchObject({
      team: 'Away FC',
      played: 2,
      points: 3,
      goalsFor: 4,
      goalDifference: 2,
    });
    expect(table[1]).toMatchObject({ team: 'Home FC', points: 3 });
    expect(table[0].form).toEqual(['W', 'L']);
  });

  it('summarises outcomes and goal volume', () => {
    const summary = leagueSummary([
      match({}),
      match({ id: '2', result: 'D', homeGoals: 1 }),
    ]);
    expect(summary.completed).toBe(2);
    expect(summary.goals).toBe(5);
    expect(summary.averageGoals).toBeCloseTo(2.5);
    expect(summary.homeWins).toBe(1);
    expect(summary.draws).toBe(1);
  });

  it('formats percentages', () => {
    expect(formatPercent(0.456)).toBe('46%');
    expect(formatPercent(null)).toBe('—');
  });
});
