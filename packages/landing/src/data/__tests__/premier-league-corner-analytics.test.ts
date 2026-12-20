import cornerAnalyticsJson from '@/data/premier-league-corner-analytics.json';

type CornerAnalyticsSnapshot = {
  league: string;
  seasonWindow: string;
  matches: number;
  teams: number;
  seasons: string[];
  totalLines: Array<{ line: number; matches: number }>;
  teamProfiles: Array<{ team: string; matches: number }>;
  teamLineCandidates: Array<{
    team: string;
    venue: string;
    line: number;
    rate: number;
    wilsonLowerBound: number;
  }>;
};

const data = cornerAnalyticsJson as unknown as CornerAnalyticsSnapshot;

describe('Premier League corner analytics snapshot', () => {
  it('covers the latest five seasons', () => {
    expect(data.league).toBe('Premier League');
    expect(data.seasonWindow).toBe('2022/23–2026/27');
    expect(data.seasons).toHaveLength(5);
    expect(data.matches).toBe(1670);
    expect(data.teams).toBe(27);
  });

  it('contains total-line, team-profile and safety-candidate tables', () => {
    expect(data.totalLines.length).toBeGreaterThanOrEqual(9);
    expect(data.totalLines.every((line) => line.matches === data.matches)).toBe(
      true
    );
    expect(data.teamProfiles.length).toBe(data.teams);
    expect(data.teamLineCandidates.length).toBeGreaterThan(300);
    expect(
      data.teamLineCandidates.every(
        (candidate) =>
          candidate.rate >= 0 &&
          candidate.rate <= 1 &&
          candidate.wilsonLowerBound >= 0 &&
          candidate.wilsonLowerBound <= candidate.rate
      )
    ).toBe(true);
  });

  it('retains the headline safest-team angle used by the blog series', () => {
    const manCityHome35 = data.teamLineCandidates.find(
      (candidate) =>
        candidate.team === 'Man City' &&
        candidate.venue === 'home' &&
        candidate.line === 3.5
    );
    expect(manCityHome35?.rate).toBeGreaterThan(0.89);
  });
});
