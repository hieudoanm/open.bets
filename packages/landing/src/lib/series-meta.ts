export const SERIES_META: Record<
  string,
  { title: string; description: string }
> = {
  'corner-analytics': {
    title: 'Corner Analytics',
    description:
      'A five-season Premier League corner study covering hit rates, Wilson confidence bounds, team profiles and a price-first betting methodology.',
  },
};

export const seriesTitle = (slug: string | undefined): string | undefined =>
  slug ? SERIES_META[slug]?.title : undefined;
