export interface BlogPostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
}

export const BLOG_POSTS: BlogPostMeta[] = [
  {
    slug: 'notes-from-the-personal-mba',
    title: 'Notes from The Personal MBA',
    description: 'Key takeaways from Josh Kaufman\'s guide to mastering business fundamentals.',
    date: '2026-02-20',
  },
  {
    slug: 'quotes',
    title: 'Quotes',
    description: 'A growing collection of quotes that have shaped my thinking.',
    date: '2026-02-21',
  },
];
