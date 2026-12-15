import { vi } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import CommonPost from './common-post.jsx';

it('renders fetched common post content', async () => {
  const originalFetch = global.fetch;
  vi.stubEnv('VITE_WEB_URL', 'https://example.com');
  global.fetch = vi.fn().mockResolvedValue({
    text: () => Promise.resolve('<p>Privacy policy text</p>')
  });

  try {
    render(<CommonPost />);

    expect(await screen.findByText('Privacy policy text')).toBeTruthy();
    expect(global.fetch).toHaveBeenCalledWith(
      'https://example.com/config/privacypolicy.html'
    );
  } finally {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
  }
});
