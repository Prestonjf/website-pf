import { vi } from 'vitest';
import React, { act, createRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Home from './home.jsx';

const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
  vi.unstubAllEnvs();
});

async function mountHome(history = { push: vi.fn() }, ref = null) {
  const view = render(
    <BrowserRouter>
      <Home history={history} ref={ref} />
    </BrowserRouter>
  );
  await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  return view;
}

it('loads featured posts and skips missing or failed post configurations', async () => {
  vi.stubEnv('VITE_WEB_URL', 'https://example.com');
  const errorLog = vi.spyOn(console, 'log').mockImplementation(() => {});
  global.fetch = vi.fn()
    .mockResolvedValueOnce({
      text: () => Promise.resolve('featured:\n  - first\n  - missing-id\n  - failed')
    })
    .mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ id: 'first', name: 'Featured Post' })
    })
    .mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ name: 'Missing ID' })
    })
    .mockRejectedValueOnce(new Error('Post configuration unavailable'));

  try {
    await mountHome();

    expect(await screen.findByText('Featured Post |')).toBeTruthy();
    expect(screen.queryByText('Missing ID')).toBeNull();
    expect(errorLog).toHaveBeenCalled();
    expect(global.fetch).toHaveBeenNthCalledWith(
      1,
      'https://example.com/config/featured.yml',
      { method: 'get', cache: 'reload' }
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      'https://example.com/posts/first/config.json',
      { cache: 'reload' }
    );
  } finally {
    errorLog.mockRestore();
  }
});

it('submits an encoded search and clears the search value', async () => {
  vi.stubEnv('VITE_WEB_URL', 'https://example.com');
  global.fetch = vi.fn().mockResolvedValue({
    text: () => Promise.resolve('featured: []')
  });
  const history = { push: vi.fn() };
  const home = createRef();
  await mountHome(history, home);

  const preventDefault = vi.fn();
  act(() => {
    home.current.handleSearchChange({ target: { value: 'react & python' } });
  });
  act(() => {
    home.current.submitSearchForm({ preventDefault });
  });

  expect(history.push).toHaveBeenCalledWith('/search?q=react%20%26%20python');
  expect(preventDefault).toHaveBeenCalled();
  expect(home.current.state.searchValue).toBe('');
});

it('logs when the featured configuration request fails', async () => {
  vi.stubEnv('VITE_WEB_URL', 'https://example.com');
  const error = new Error('Featured configuration unavailable');
  const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = vi.fn().mockRejectedValue(error);

  try {
    await mountHome();
    await waitFor(() => expect(errorLog).toHaveBeenCalledWith(error));
    expect(screen.queryByText('Featured Post |')).toBeNull();
  } finally {
    errorLog.mockRestore();
  }
});

it('logs when the featured configuration body cannot be read', async () => {
  vi.stubEnv('VITE_WEB_URL', 'https://example.com');
  const error = new Error('Invalid response body');
  const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = vi.fn().mockResolvedValue({
    text: () => Promise.reject(error)
  });

  try {
    await mountHome();
    await waitFor(() => expect(errorLog).toHaveBeenCalledWith(error));
    expect(screen.queryByText('Featured Post |')).toBeNull();
  } finally {
    errorLog.mockRestore();
  }
});
