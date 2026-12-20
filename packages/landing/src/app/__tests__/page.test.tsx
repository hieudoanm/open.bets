import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomePage from '@/app/page';

describe('HomePage', () => {
  it('renders the sportsbook hero', () => {
    render(<HomePage />);
    expect(
      screen.getByRole('heading', {
        name: 'An open sportsbook interface for football odds and results.',
      })
    ).toBeInTheDocument();
  });

  it('adds a historical price to the demo bet slip', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const oddsButtons = screen.getAllByRole('button', { name: /Home/ });
    await user.click(oddsButtons[0]);

    expect(screen.getByLabelText('Demo stake')).toBeInTheDocument();
    expect(
      screen.getAllByText(/Full-time result · Home/).length
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: 'Place paper bet' })
    ).toBeEnabled();
  });
});
