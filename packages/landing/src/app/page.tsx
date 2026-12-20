import type { Metadata, NextPage } from 'next';
import Sportsbook from '@/components/sportsbook/Sportsbook';
import premierLeagueJson from '@/data/premier-league.json';
import type { PremierLeagueData } from '@/lib/betting';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  title: 'Premier League sportsbook demo',
  description:
    'An open-source, bet365-style football sportsbook interface powered by historical Premier League results and odds.',
};

const premierLeagueData = premierLeagueJson as unknown as PremierLeagueData;

const HomePage: NextPage = () => <Sportsbook data={premierLeagueData} />;

export default HomePage;
