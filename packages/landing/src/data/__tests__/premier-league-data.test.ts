import premierLeagueJson from '@/data/premier-league.json';
import type { PremierLeagueData } from '@/lib/betting';

const data = premierLeagueJson as unknown as PremierLeagueData;

describe('Premier League data snapshot', () => {
  it('contains the imported 2026/2027 football-data.co.uk rows', () => {
    expect(data.league).toBe('Premier League');
    expect(data.country).toBe('England');
    expect(data.season).toBe('2026/2027');
    expect(data.matches.length).toBeGreaterThan(100);
    expect(data.source.pageUrl).toBe(
      'https://football-data.co.uk/englandm.php'
    );
  });

  it('covers twenty teams and includes result odds', () => {
    const teams = new Set(
      data.matches.flatMap((match) => [match.homeTeam, match.awayTeam])
    );
    expect(teams.size).toBe(20);
    expect(
      data.matches.every(
        (match) =>
          match.odds.home !== null &&
          match.odds.draw !== null &&
          match.odds.away !== null
      )
    ).toBe(true);
  });
});
