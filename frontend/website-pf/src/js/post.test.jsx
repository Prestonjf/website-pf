import { vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import Post from './post.jsx';

const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
  vi.unstubAllEnvs();
});

function renderPost(pathname) {
  return render(
    <BrowserRouter>
      <HelmetProvider>
        <Post location={{ pathname }} />
      </HelmetProvider>
    </BrowserRouter>
  );
}

it('renders a not-found message when the location is not a post', () => {
  renderPost('/');

  expect(screen.getByRole('heading', { name: '404' })).toBeTruthy();
  expect(screen.getByText("Oops! We couldn't find that resource.")).toBeTruthy();
});

it('falls back to the old YAML config for an existing post', async () => {
  vi.stubEnv('VITE_WEB_URL', 'https://example.com');
  const yamlStr = `id: "1"
name: Test Post
author:
  name: Author
htmlFile: post.html
primaryImageFile: cover.jpg
createdDate: "2024-01-01T00:00:00Z"
updatedDate: "2024-01-02T00:00:00Z"
tags:
  - react
  - testing
`;
  const htmlStr = '<p>Fetched content</p>';
  global.fetch = vi.fn()
    .mockResolvedValueOnce({ status: 404 })
    .mockResolvedValueOnce({ ok: true, text: () => Promise.resolve(yamlStr) })
    .mockResolvedValueOnce({ text: () => Promise.resolve(htmlStr) });

  renderPost('/post/1');

  expect(await screen.findByRole('heading', { name: 'Test Post' })).toBeTruthy();
  expect(screen.getByText('Fetched content')).toBeTruthy();
  expect(screen.getByText(/Author/)).toBeTruthy();
  expect(screen.getByAltText('primary-post-img').getAttribute('src')).toBe(
    'https://example.com/posts/1/cover.jpg'
  );
  expect(screen.getByRole('link', { name: 'react' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'testing' })).toBeTruthy();
  expect(screen.getByText(/Updated:/)).toBeTruthy();
  expect(global.fetch).toHaveBeenNthCalledWith(
    1,
    'https://example.com/posts/1/config.json',
    { cache: 'reload' }
  );
  expect(global.fetch).toHaveBeenNthCalledWith(
    2,
    'https://example.com/posts/1/config.yml',
    { cache: 'reload' }
  );
});
