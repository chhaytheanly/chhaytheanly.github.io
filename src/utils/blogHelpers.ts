import type { BlogPost } from '../types/blog';

/** Format an ISO date (YYYY-MM-DD) into an uppercase editorial stamp. */
export function formatBlogDate(iso: string): string {
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed
    .toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' })
    .toUpperCase();
}

/** Compute an estimated reading time from structured blocks when `readTime` is omitted. */
export function estimateReadTime(post: BlogPost): string {
  if (post.readTime) return post.readTime;

  let words = post.title.split(/\s+/).length + post.excerpt.split(/\s+/).length;
  for (const block of post.blocks) {
    if (block.type === 'paragraph' || block.type === 'heading' || block.type === 'quote' || block.type === 'callout') {
      words += block.text.split(/\s+/).length;
    } else if (block.type === 'list') {
      words += block.items.join(' ').split(/\s+/).length;
    } else if (block.type === 'code') {
      words += Math.ceil(block.code.split(/\s+/).length * 0.5);
    }
  }

  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} MIN READ`;
}
