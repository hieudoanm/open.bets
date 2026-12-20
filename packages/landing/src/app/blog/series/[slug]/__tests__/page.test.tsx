import { render, screen } from '@testing-library/react';
import SeriesDetailPage, {
  generateMetadata,
  generateStaticParams,
} from '../page';

const renderSeries = async (slug: string) =>
  render(await SeriesDetailPage({ params: Promise.resolve({ slug }) }));

describe('SeriesDetailPage', () => {
  it('generates static params for every series', () => {
    expect(generateStaticParams().map((p) => p.slug)).toEqual([
      'corner-analytics',
    ]);
  });

  it('renders the series title, description and numbered posts', async () => {
    await renderSeries('corner-analytics');
    expect(
      screen.getByRole('heading', { name: 'Corner Analytics' })
    ).toBeInTheDocument();
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Read post/ })).toHaveLength(3);
  });

  it('returns empty metadata for a missing series', async () => {
    await expect(
      generateMetadata({ params: Promise.resolve({ slug: 'missing' }) })
    ).resolves.toEqual({});
  });
});
