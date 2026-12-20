import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Sportsbook from '@/components/sportsbook/Sportsbook';
import premierLeagueJson from '@/data/premier-league.json';
import type { PremierLeagueData } from '@/lib/betting';

const data = premierLeagueJson as unknown as PremierLeagueData;

describe('Sportsbook', () => {
  it('expands a match detail panel with statistics and odds movement', async () => {
    const user = userEvent.setup();
    render(<Sportsbook data={data} />);

    await user.click(screen.getAllByRole('button', { name: 'Details' })[0]);

    expect(screen.getByText('xG')).toBeInTheDocument();
    expect(screen.getByText('On target')).toBeInTheDocument();
    expect(screen.getAllByText(/shortened|drifted|unchanged/)).not.toHaveLength(
      0
    );
  });

  it('builds a total-goals paper accumulator and records a demo ticket', async () => {
    const user = userEvent.setup();
    render(<Sportsbook data={data} />);

    await user.click(screen.getByRole('button', { name: 'Total goals 2.5' }));
    await user.click(screen.getAllByRole('button', { name: /Over 2.5/ })[0]);

    expect(screen.getByText(/Total goals 2.5 · Over 2.5/)).toBeInTheDocument();
    const latestMatch = [...data.matches].sort((a, b) =>
      b.kickoffUtc.localeCompare(a.kickoffUtc)
    )[0];
    const firstOverOdds =
      latestMatch.odds.closingOver25 ?? latestMatch.odds.over25 ?? 0;
    expect(
      screen.getByText(`£${(10 * firstOverOdds).toFixed(2)}`)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Place paper bet' }));
    expect(screen.getByText(/No wager was placed/)).toBeInTheDocument();
  });

  it('clears selections from the demo slip', async () => {
    const user = userEvent.setup();
    render(<Sportsbook data={data} />);

    await user.click(screen.getAllByRole('button', { name: /Home/ })[0]);
    expect(
      screen.getByRole('button', { name: 'Place paper bet' })
    ).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Clear slip' }));
    expect(
      screen.getByRole('button', { name: 'Place paper bet' })
    ).toBeDisabled();
  });
});
