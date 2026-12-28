import { vi } from 'vitest';
import { formatTimeStamp, getContentFileUrl, getPostPath } from './utils.js';

afterEach(() => {
  vi.unstubAllEnvs();
});

it('formats timestamps and returns an empty value for a missing timestamp', () => {
  expect(formatTimeStamp('')).toBe('');
  expect(formatTimeStamp('2024-01-02T03:04:00Z')).toContain('EST');
});

it('normalizes file paths and chooses a prefix for post assets', () => {
  vi.stubEnv('VITE_WEB_URL', 'https://example.com');

  expect(getContentFileUrl('/images/cover.jpg', '/my-post')).toBe(
    'https://example.com/posts/my-post/images/cover.jpg'
  );
  expect(getContentFileUrl('/media/cover.jpg', '/my-post')).toBe(
    'https://example.com/media/cover.jpg'
  );
  expect(getContentFileUrl('config/data.yml', 'my-post')).toBe(
    'https://example.com/config/data.yml'
  );
  expect(getContentFileUrl('posts/other/index.html', 'my-post')).toBe(
    'https://example.com/posts/other/index.html'
  );
});

it('builds a post route from its path', () => {
  expect(getPostPath('my-post')).toBe('/post/my-post');
});
