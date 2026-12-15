import { vi } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import Search from './search.jsx';

it('renders search results', async () => {
  const originalFetch = global.fetch;
  const originalPath = window.location.pathname + window.location.search;

  vi.stubEnv('VITE_API_URL', 'https://api.example.com');
  vi.stubEnv('VITE_API_KEY', 'test-key');
  window.history.pushState({}, '', '/search?q=react');
  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ posts: [] })
  });

  try {
    const { container } = render(
      <BrowserRouter>
        <HelmetProvider>
          <Search location={{ pathname: '/search', search: '?q=react' }} />
        </HelmetProvider>
      </BrowserRouter>
    );

    expect(container.querySelector('.post-title').textContent).toContain('Post Search Results');
    expect(screen.getByRole('heading', { name: 'Search: react' })).toBeTruthy();
    await waitFor(() => expect(container.querySelector('.spinner-border')).toBeNull());
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.com/posts/search?q=react',
      expect.objectContaining({ method: 'get' })
    );
  } finally {
    window.history.pushState({}, '', originalPath);
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
  }
});
