/**
 * The nav links: the homepage's sections, then the blog. The Nav is shared by
 * every page (the homepage, /blog, blog posts, /tools and the tool pages), so a
 * section link is rooted at `/` — a bare `#tools` would point nowhere off the
 * homepage.
 */
export type NavLink = { label: string; href: string };

export const NAV_LINKS: readonly NavLink[] = [
  { label: 'About', href: '/#about' },
  { label: 'Presentations', href: '/#presentations' },
  { label: 'Tools', href: '/#tools' },
  { label: 'Contact', href: '/#contact' },
  { label: 'Blog', href: '/blog' },
];
