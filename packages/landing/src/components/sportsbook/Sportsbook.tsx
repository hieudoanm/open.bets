'use client';

import type { FC, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import {
  PiArrowDown,
  PiArrowUp,
  PiBasketball,
  PiChartBar,
  PiChartLine,
  PiClock,
  PiCricket,
  PiListBullets,
  PiMinus,
  PiShieldWarning,
  PiSoccerBall,
  PiTennisBall,
  PiTicket,
  PiX,
} from 'react-icons/pi';
import {
  buildLeagueTable,
  combinedOdds,
  formatDecimal,
  formatPercent,
  leagueSummary,
  oddsForOutcome,
  outcomeLabels,
  potentialReturn,
  resultMarketOverround,
  type BetSelection,
  type FootballMatch,
  type Market,
  type PremierLeagueData,
  type ResultOutcome,
  type TotalOutcome,
} from '@/lib/betting';

const RESULT_OUTCOMES: ResultOutcome[] = ['home', 'draw', 'away'];
const TOTAL_OUTCOMES: TotalOutcome[] = ['over', 'under'];

const MARKET_LABELS: Record<Market, string> = {
  result: 'Full-time result',
  total25: 'Total goals 2.5',
};

const COMPETITIONS = [
  'Premier League',
  'Championship',
  'FA Cup',
  'La Liga',
  'Serie A',
  'Bundesliga',
];

const initials = (team: string) => {
  const parts = team.split(/\s+/);
  return (
    parts.length === 1
      ? team.slice(0, 2)
      : parts
          .map((part) => part[0])
          .join('')
          .slice(0, 2)
  ).toUpperCase();
};

const numeric = (value: number | null) =>
  value === null ? '—' : String(value);

const formatDate = (match: FootballMatch) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(match.kickoffUtc));

const selectionKey = (selection: BetSelection) =>
  `${selection.matchId}:${selection.market}:${selection.outcome}`;

const StatCard: FC<{ label: string; value: string; children?: ReactNode }> = ({
  label,
  value,
  children,
}) => (
  <div className="border-base-content/10 bg-base-100 text-base-content rounded-2xl border p-4 shadow-sm">
    <div className="text-base-content/50 text-xs font-bold tracking-wide uppercase">
      {label}
    </div>
    <div className="mt-1 text-2xl font-black">{value}</div>
    {children && (
      <div className="text-base-content/60 mt-1 text-xs">{children}</div>
    )}
  </div>
);

const FormBadge: FC<{ result: 'W' | 'D' | 'L' }> = ({ result }) => (
  <span
    className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-black text-white ${
      result === 'W'
        ? 'bg-success'
        : result === 'D'
          ? 'bg-neutral/50'
          : 'bg-error'
    }`}>
    {result}
  </span>
);

const OddsButton: FC<{
  label: string;
  odds: number | null;
  active: boolean;
  onClick: () => void;
}> = ({ label, odds, active, onClick }) => (
  <button
    type="button"
    aria-pressed={active}
    disabled={odds === null}
    onClick={onClick}
    className={`min-h-14 rounded-xl border px-3 py-2 text-left transition-all ${
      active
        ? 'border-accent bg-accent text-accent-content shadow-sm'
        : 'border-base-content/10 bg-base-100 hover:border-primary hover:bg-primary hover:text-primary-content'
    } disabled:cursor-not-allowed disabled:opacity-35`}>
    <span className="block text-[10px] font-bold tracking-wider uppercase opacity-70">
      {label}
    </span>
    <span className="block text-lg leading-none font-black">
      {formatDecimal(odds)}
    </span>
  </button>
);

const Movement: FC<{ opening: number | null; closing: number | null }> = ({
  opening,
  closing,
}) => {
  if (!opening || !closing || opening === closing) {
    return (
      <span className="text-base-content/50 inline-flex items-center gap-1">
        <PiMinus /> unchanged
      </span>
    );
  }
  if (closing < opening) {
    return (
      <span className="text-success inline-flex items-center gap-1 font-semibold">
        <PiArrowDown /> shortened
      </span>
    );
  }
  return (
    <span className="text-error inline-flex items-center gap-1 font-semibold">
      <PiArrowUp /> drifted
    </span>
  );
};

const DetailStat: FC<{
  label: string;
  home: number | null;
  away: number | null;
}> = ({ label, home, away }) => (
  <div className="bg-base-100 rounded-xl p-3 text-center">
    <div className="grid grid-cols-3 items-center gap-2 text-sm font-bold">
      <span>{numeric(home)}</span>
      <span className="text-base-content/45 text-[10px] font-bold tracking-wide uppercase">
        {label}
      </span>
      <span>{numeric(away)}</span>
    </div>
  </div>
);

const Sportsbook: FC<{ data: PremierLeagueData }> = ({ data }) => {
  const [market, setMarket] = useState<Market>('result');
  const [selections, setSelections] = useState<BetSelection[]>([]);
  const [stake, setStake] = useState('10');
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(24);
  const [notice, setNotice] = useState<string | null>(null);

  const matches = useMemo(
    () =>
      [...data.matches].sort((a, b) =>
        b.kickoffUtc.localeCompare(a.kickoffUtc)
      ),
    [data.matches]
  );
  const completedMatches = useMemo(
    () => matches.filter((match) => match.status === 'FT'),
    [matches]
  );
  const table = useMemo(
    () => buildLeagueTable(completedMatches),
    [completedMatches]
  );
  const summary = useMemo(
    () => leagueSummary(completedMatches),
    [completedMatches]
  );
  const visibleMatches = matches.slice(0, visibleCount);
  const stakeValue = Number.parseFloat(stake) || 0;
  const totalOdds = combinedOdds(selections);
  const returns = potentialReturn(stakeValue, selections);
  const overrounds = completedMatches
    .map(resultMarketOverround)
    .filter((value): value is number => value !== null);
  const averageOverround = overrounds.length
    ? overrounds.reduce((total, value) => total + value, 0) / overrounds.length
    : null;

  const isSelected = (
    match: FootballMatch,
    selectedMarket: Market,
    outcome: ResultOutcome | TotalOutcome
  ) =>
    selections.some(
      (selection) =>
        selection.matchId === match.id &&
        selection.market === selectedMarket &&
        selection.outcome === outcome
    );

  const toggleSelection = (
    match: FootballMatch,
    selectedMarket: Market,
    outcome: ResultOutcome | TotalOutcome
  ) => {
    const odds = oddsForOutcome(match, selectedMarket, outcome);
    if (!odds) return;

    setSelections((current) => {
      const nextSelection: BetSelection = {
        matchId: match.id,
        market: selectedMarket,
        outcome,
        label: outcomeLabels[outcome],
        odds,
      };
      const key = selectionKey(nextSelection);
      if (current.some((selection) => selectionKey(selection) === key)) {
        return current.filter((selection) => selectionKey(selection) !== key);
      }
      return [
        ...current.filter(
          (selection) =>
            !(
              selection.matchId === match.id &&
              selection.market === selectedMarket
            )
        ),
        nextSelection,
      ];
    });
    setNotice(null);
  };

  const matchById = (id: string) => matches.find((match) => match.id === id);

  return (
    <main className="bg-base-200 min-h-screen">
      <section className="border-base-content/10 bg-neutral text-neutral-content border-b">
        <div className="mx-auto max-w-7xl px-5 py-10">
          <div className="badge badge-accent badge-lg mb-5 gap-2 font-bold">
            <PiShieldWarning /> Open-source demo · no real-money wagering
          </div>
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-accent mb-3 text-sm font-black tracking-[0.3em] uppercase">
                {data.country} · {data.league} · {data.season}
              </p>
              <h1 className="max-w-3xl text-4xl font-black tracking-tight md:text-6xl">
                An open sportsbook interface for football odds and results.
              </h1>
              <p className="text-neutral-content/70 mt-5 max-w-2xl text-lg">
                Explore historical Premier League prices, results, expected
                goals and market margins through a bet365-style coupon, table
                and demo bet slip.
              </p>
            </div>
            <a
              href={data.source.pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-accent btn-lg">
              Data source
            </a>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Matches" value={String(summary.completed)} />
            <StatCard label="Goals" value={String(summary.goals)}>
              {summary.averageGoals.toFixed(2)} per match
            </StatCard>
            <StatCard label="Teams" value={String(summary.teams)} />
            <StatCard
              label="Favourite strike rate"
              value={formatPercent(summary.favouriteStrikeRate)}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 xl:grid-cols-[210px_minmax(0,1fr)_330px]">
        <aside className="hidden xl:block">
          <div className="sticky top-20 space-y-4">
            <nav className="border-base-content/10 bg-base-100 rounded-2xl border p-3 shadow-sm">
              <div className="text-base-content/45 px-2 pb-2 text-xs font-black tracking-wider uppercase">
                Sports
              </div>
              {[
                { name: 'Football', Icon: PiSoccerBall },
                { name: 'Tennis', Icon: PiTennisBall },
                { name: 'Basketball', Icon: PiBasketball },
                { name: 'Cricket', Icon: PiCricket },
              ].map(({ name, Icon }) => (
                <button
                  type="button"
                  key={name}
                  disabled={name !== 'Football'}
                  className={`mb-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${
                    name === 'Football'
                      ? 'bg-primary text-primary-content'
                      : 'text-base-content/45 cursor-not-allowed'
                  }`}>
                  <Icon /> {name}
                </button>
              ))}
            </nav>
            <nav className="border-base-content/10 bg-base-100 rounded-2xl border p-3 shadow-sm">
              <div className="text-base-content/45 px-2 pb-2 text-xs font-black tracking-wider uppercase">
                Competitions
              </div>
              {COMPETITIONS.map((competition) => (
                <div
                  key={competition}
                  className={`mb-1 rounded-xl px-3 py-2 text-sm font-semibold ${
                    competition === 'Premier League'
                      ? 'bg-accent/25 text-base-content'
                      : 'text-base-content/40'
                  }`}>
                  {competition}
                </div>
              ))}
            </nav>
          </div>
        </aside>

        <section
          id="results"
          aria-labelledby="coupon-heading"
          className="min-w-0">
          <div className="border-base-content/10 bg-base-100 overflow-hidden rounded-2xl border shadow-sm">
            <div className="border-base-content/10 flex flex-wrap items-center gap-3 border-b p-4">
              <div className="mr-auto">
                <h2 id="coupon-heading" className="text-xl font-black">
                  Historical odds coupon
                </h2>
                <p className="text-base-content/55 text-sm">
                  Closing prices where available · latest matches first
                </p>
              </div>
              {(Object.keys(MARKET_LABELS) as Market[]).map((key) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => setMarket(key)}
                  className={`btn btn-sm ${market === key ? 'btn-primary' : 'btn-ghost'}`}>
                  {MARKET_LABELS[key]}
                </button>
              ))}
            </div>

            <div className="divide-base-content/10 divide-y">
              {visibleMatches.map((match) => {
                const outcomes =
                  market === 'result' ? RESULT_OUTCOMES : TOTAL_OUTCOMES;
                const expanded = expandedMatchId === match.id;
                return (
                  <article key={match.id} className="p-4">
                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-center">
                      <div className="min-w-0">
                        <div className="text-base-content/50 mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
                          <span className="badge badge-sm badge-neutral">
                            {match.status}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <PiClock /> {formatDate(match)} · {match.time}
                          </span>
                          {match.referee && (
                            <span>Referee: {match.referee}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="min-w-0 flex-1">
                            {[match.homeTeam, match.awayTeam].map((team) => (
                              <div
                                key={team}
                                className="flex items-center gap-2 py-1">
                                <span className="bg-primary text-primary-content flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-black">
                                  {initials(team)}
                                </span>
                                <span className="truncate text-sm font-bold">
                                  {team}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div className="text-center">
                            <div className="bg-base-200 rounded-xl px-3 py-2 font-mono text-lg font-black">
                              {match.homeGoals ?? '–'}–{match.awayGoals ?? '–'}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedMatchId(expanded ? null : match.id)
                              }
                              className="btn btn-ghost btn-xs mt-2">
                              {expanded ? 'Hide details' : 'Details'}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`grid gap-2 ${
                          outcomes.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                        }`}>
                        {outcomes.map((outcome) => (
                          <OddsButton
                            key={outcome}
                            label={outcomeLabels[outcome]}
                            odds={oddsForOutcome(match, market, outcome)}
                            active={isSelected(match, market, outcome)}
                            onClick={() =>
                              toggleSelection(match, market, outcome)
                            }
                          />
                        ))}
                      </div>
                    </div>

                    {expanded && (
                      <div className="bg-base-200 mt-4 rounded-2xl p-3">
                        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
                          <DetailStat
                            label="xG"
                            home={match.stats.homeExpectedGoals}
                            away={match.stats.awayExpectedGoals}
                          />
                          <DetailStat
                            label="Shots"
                            home={match.stats.homeShots}
                            away={match.stats.awayShots}
                          />
                          <DetailStat
                            label="On target"
                            home={match.stats.homeShotsOnTarget}
                            away={match.stats.awayShotsOnTarget}
                          />
                          <DetailStat
                            label="Corners"
                            home={match.stats.homeCorners}
                            away={match.stats.awayCorners}
                          />
                        </div>
                        <div className="text-base-content/60 mt-3 grid gap-2 text-xs md:grid-cols-3">
                          <span>
                            Home {formatDecimal(match.odds.home)} →{' '}
                            {formatDecimal(match.odds.closingHome)}{' '}
                            <Movement
                              opening={match.odds.home}
                              closing={match.odds.closingHome}
                            />
                          </span>
                          <span>
                            Draw {formatDecimal(match.odds.draw)} →{' '}
                            {formatDecimal(match.odds.closingDraw)}{' '}
                            <Movement
                              opening={match.odds.draw}
                              closing={match.odds.closingDraw}
                            />
                          </span>
                          <span>
                            Away {formatDecimal(match.odds.away)} →{' '}
                            {formatDecimal(match.odds.closingAway)}{' '}
                            <Movement
                              opening={match.odds.away}
                              closing={match.odds.closingAway}
                            />
                          </span>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {visibleCount < matches.length && (
              <div className="border-base-content/10 border-t p-4 text-center">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setVisibleCount((count) => count + 24)}>
                  Show more matches
                </button>
              </div>
            )}
          </div>
        </section>

        <aside aria-label="Demo bet slip">
          <div className="border-base-content/10 bg-neutral text-neutral-content sticky top-20 rounded-2xl border shadow-xl">
            <div className="border-neutral-content/10 flex items-center justify-between border-b p-4">
              <div className="flex items-center gap-2 font-black">
                <PiTicket className="text-accent h-5 w-5" /> Bet slip
              </div>
              <span className="badge badge-accent">{selections.length}</span>
            </div>
            <div className="max-h-[55vh] overflow-y-auto p-4">
              {selections.length === 0 ? (
                <div className="text-neutral-content/55 py-10 text-center text-sm">
                  <PiTicket className="mx-auto mb-3 h-10 w-10 opacity-40" />
                  Select historical odds from the coupon to build a paper
                  accumulator.
                </div>
              ) : (
                <div className="space-y-3">
                  {selections.map((selection) => {
                    const match = matchById(selection.matchId);
                    return (
                      <div
                        key={selectionKey(selection)}
                        className="bg-neutral-content/8 rounded-xl p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-accent text-xs font-black uppercase">
                              {MARKET_LABELS[selection.market]} ·{' '}
                              {selection.label}
                            </div>
                            <div className="mt-1 text-sm font-bold">
                              {match
                                ? `${match.homeTeam} v ${match.awayTeam}`
                                : selection.matchId}
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${selection.label}`}
                            onClick={() =>
                              setSelections((current) =>
                                current.filter(
                                  (item) =>
                                    selectionKey(item) !==
                                    selectionKey(selection)
                                )
                              )
                            }
                            className="btn btn-ghost btn-xs btn-square">
                            <PiX />
                          </button>
                        </div>
                        <div className="mt-2 text-right font-mono text-lg font-black">
                          {selection.odds.toFixed(2)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="border-neutral-content/10 border-t p-4">
              <label
                className="text-xs font-bold tracking-wider uppercase opacity-70"
                htmlFor="stake">
                Demo stake
              </label>
              <div className="join mt-2 w-full">
                <span className="join-item bg-neutral-content/10 flex items-center px-3 font-black">
                  £
                </span>
                <input
                  id="stake"
                  type="number"
                  min="0"
                  step="1"
                  value={stake}
                  onChange={(event) => setStake(event.target.value)}
                  className="input input-bordered join-item text-base-content w-full"
                />
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="opacity-60">Combined odds</dt>
                  <dd className="font-mono font-black">
                    {totalOdds.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between text-lg">
                  <dt className="font-bold">Potential return</dt>
                  <dd className="text-accent font-mono font-black">
                    £{returns.toFixed(2)}
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                disabled={selections.length === 0 || stakeValue <= 0}
                onClick={() =>
                  setNotice(
                    'Demo ticket recorded for this session only. No wager was placed and no money moved.'
                  )
                }
                className="btn btn-accent mt-4 w-full">
                Place paper bet
              </button>
              {notice && (
                <div className="alert alert-success mt-3 text-xs">{notice}</div>
              )}
              <button
                type="button"
                onClick={() => setSelections([])}
                className="btn btn-ghost btn-sm mt-2 w-full">
                Clear slip
              </button>
              <p className="text-neutral-content/45 mt-3 text-[11px] leading-relaxed">
                Educational interface only. Prices are historical, may be
                incomplete, and are not an offer to bet.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <section id="table" className="mx-auto max-w-7xl px-5 pb-10">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.55fr)]">
          <div className="border-base-content/10 bg-base-100 overflow-hidden rounded-2xl border shadow-sm">
            <div className="border-base-content/10 flex items-center gap-2 border-b p-4">
              <PiListBullets className="text-primary h-5 w-5" />
              <h2 className="text-xl font-black">Premier League table</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="table-sm table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Team</th>
                    <th>P</th>
                    <th>W</th>
                    <th>D</th>
                    <th>L</th>
                    <th>GF</th>
                    <th>GA</th>
                    <th>GD</th>
                    <th>Pts</th>
                    <th>Form</th>
                  </tr>
                </thead>
                <tbody>
                  {table.map((standing, index) => (
                    <tr key={standing.team} className="hover">
                      <td className="font-bold">{index + 1}</td>
                      <td>
                        <div className="flex items-center gap-2 font-bold">
                          <span className="bg-primary text-primary-content flex h-6 w-6 items-center justify-center rounded-md text-[9px]">
                            {initials(standing.team)}
                          </span>
                          {standing.team}
                        </div>
                      </td>
                      <td>{standing.played}</td>
                      <td>{standing.won}</td>
                      <td>{standing.drawn}</td>
                      <td>{standing.lost}</td>
                      <td>{standing.goalsFor}</td>
                      <td>{standing.goalsAgainst}</td>
                      <td>{standing.goalDifference}</td>
                      <td className="font-black">{standing.points}</td>
                      <td>
                        <div className="flex gap-1">
                          {standing.form.map((result, formIndex) => (
                            <FormBadge
                              key={`${standing.team}-${formIndex}`}
                              result={result}
                            />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="border-base-content/10 bg-base-100 rounded-2xl border p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <PiChartBar className="text-primary h-5 w-5" />
                <h2 className="text-xl font-black">Outcome split</h2>
              </div>
              {[
                ['Home wins', summary.homeWins, 'bg-primary'],
                ['Draws', summary.draws, 'bg-neutral'],
                ['Away wins', summary.awayWins, 'bg-accent'],
              ].map(([label, count, colour]) => {
                const numericCount = Number(count);
                const share = summary.completed
                  ? numericCount / summary.completed
                  : 0;
                return (
                  <div key={label} className="mb-4">
                    <div className="mb-1 flex justify-between text-sm font-bold">
                      <span>{label}</span>
                      <span>{formatPercent(share)}</span>
                    </div>
                    <div className="bg-base-200 h-2 overflow-hidden rounded-full">
                      <div
                        className={`${colour} h-full rounded-full`}
                        style={{ width: `${share * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-base-content/10 bg-base-100 rounded-2xl border p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <PiChartLine className="text-primary h-5 w-5" />
                <h2 className="text-xl font-black">Market notes</h2>
              </div>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-base-content/55">
                    Average 1X2 overround
                  </dt>
                  <dd className="font-black">
                    {formatPercent(averageOverround, 1)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-base-content/55">
                    Average goals per match
                  </dt>
                  <dd className="font-black">
                    {summary.averageGoals.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-base-content/55">Rows imported</dt>
                  <dd className="font-black">{data.matches.length}</dd>
                </div>
              </dl>
              <p className="text-base-content/55 mt-4 text-xs leading-relaxed">
                Overround above 100% represents the bookmaker margin implied by
                decimal odds. This interface is for data exploration and
                software education, not betting advice.
              </p>
              <a
                href={data.source.csvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm mt-4 w-full">
                Download source CSV
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Sportsbook;
