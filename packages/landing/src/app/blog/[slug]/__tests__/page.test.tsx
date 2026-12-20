import { render, screen } from '@testing-library/react';
import { getPosts } from '@/lib/blog';
import BlogPostPage, { generateMetadata, generateStaticParams } from '../page';

const renderPost = async (slug: string) =>
  render(await BlogPostPage({ params: Promise.resolve({ slug }) }));

describe('BlogPostPage', () => {
  it('generates static params for all posts', () => {
    const slugs = generateStaticParams().map((p) => p.slug);
    expect(slugs).toEqual([
      'corner-safety-index',
      'team-corner-profiles',
      'corner-betting-methodology',
    ]);
  });

  it('renders the post title, tags and content', async () => {
    await renderPost('corner-safety-index');
    expect(
      screen.getAllByRole('heading', {
        name: 'Premier League corner safety index',
      }).length
    ).toBeGreaterThan(0);
    expect(screen.getByText('corners')).toBeInTheDocument();
    expect(screen.getByTestId('markdown')).toBeInTheDocument();
  });

  it('renders previous/next navigation', async () => {
    const posts = getPosts();
    const index = posts.findIndex((p) => p.slug === 'team-corner-profiles');
    const previous = index > 0 ? posts[index - 1] : undefined;
    const next =
      index >= 0 && index < posts.length - 1 ? posts[index + 1] : undefined;
    await renderPost('team-corner-profiles');
    const hrefs = screen
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    if (previous) expect(hrefs).toContain(`/blog/${previous.slug}`);
    if (next) expect(hrefs).toContain(`/blog/${next.slug}`);
  });

  it('returns empty metadata for a missing post', async () => {
    await expect(
      generateMetadata({ params: Promise.resolve({ slug: 'missing' }) })
    ).resolves.toEqual({});
  });
});
