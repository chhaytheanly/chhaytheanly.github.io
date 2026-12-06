export type BlogAccent = 'cyan' | 'yellow' | 'red';

export type BlogBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'callout'; title?: string; text: string; tone?: BlogAccent }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'code'; code: string; language?: string; caption?: string }
  | { type: 'image'; src: string; alt: string; caption?: string };

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  readTime?: string;
  featured?: boolean;
  accent: BlogAccent;
  blocks: BlogBlock[];
};

export type BlogContent = {
  kicker: string;
  heading: [string, string];
  lede: string;
};
