import { getPost, getPosts } from '@/lib/blog';
import { getSeries, getSeriesBySlug, seriesReadingOrder } from '@/lib/series';

const CORNER_SLUGS = [
  'corner-safety-index',
  'team-corner-profiles',
  'corner-betting-methodology',
];

describe('getPosts', () => {
  it('returns the corner analytics posts in reading order', () => {
    const posts = getPosts();
    expect(posts.map((post) => post.slug)).toEqual(CORNER_SLUGS);
    const times = posts.map((post) => post.date as string);
    expect(times).toEqual([...times].sort().reverse());
  });

  it('parses front matter', () => {
    const post = getPosts().find((p) => p.slug === 'corner-safety-index');
    expect(post?.title).toBe('Premier League corner safety index');
    expect(post?.author).toBe('hieudoan');
    expect(post?.tags).toContain('corners');
    expect(post?.tags).toContain('premier-league');
    expect(post?.content).toContain('# Premier League corner safety index');
  });

  it('assigns posts to series by directory', () => {
    for (const slug of CORNER_SLUGS) {
      expect(getPost(slug)?.series).toBe('corner-analytics');
    }
  });
});

describe('getSeries', () => {
  it('groups posts into the corner analytics series', () => {
    const series = getSeries();
    expect(series.map((s) => s.slug)).toEqual(['corner-analytics']);
    expect(series[0].title).toBe('Corner Analytics');
    expect(series[0].posts).toHaveLength(3);
  });

  it('resolves the series by slug and orders posts for reading', () => {
    const series = getSeriesBySlug('corner-analytics');
    expect(series?.title).toBe('Corner Analytics');
    const ordered = series ? seriesReadingOrder(series.posts) : [];
    expect(ordered.map((post) => post.slug)).toEqual(CORNER_SLUGS);
  });
});

describe('getPost', () => {
  it('finds a post by slug', () => {
    const post = getPost('corner-safety-index');
    expect(post?.title).toBe('Premier League corner safety index');
    expect(post?.description).toContain(
      'five-season Premier League corner study'
    );
  });

  it('computes reading time without requiring a notebook', () => {
    const post = getPost('corner-safety-index');
    expect(post?.wordCount).toBeGreaterThan(0);
    expect(post?.readingTime).toBeGreaterThanOrEqual(1);
    expect(post?.notebook).toBeUndefined();
  });

  it('rejects invalid slugs', () => {
    expect(getPost('../etc/passwd')).toBeUndefined();
    expect(getPost('does-not-exist')).toBeUndefined();
  });
});
