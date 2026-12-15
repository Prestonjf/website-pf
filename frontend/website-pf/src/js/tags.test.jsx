import { vi } from 'vitest';
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import Tags from './tags.jsx';

const originalFetch = global.fetch;
const originalHeaders = global.Headers;

beforeEach(() => {
  global.Headers = class {
    constructor(headers) {
      this.headers = headers;
    }
  };
});

afterEach(() => {
  global.fetch = originalFetch;
  if (originalHeaders === undefined) {
    delete global.Headers;
  } else {
    global.Headers = originalHeaders;
  }
  window.history.pushState({}, '', '/');
});

function tagsTree(search) {
  return (
    <BrowserRouter>
      <HelmetProvider>
        <Tags location={{ pathname: '/tags', search }} />
      </HelmetProvider>
    </BrowserRouter>
  );
}

async function mountTags(search = '') {
  const view = render(tagsTree(search));
  await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  return view;
}

it('fetches and renders tag counts when no tag is selected', async () => {
  window.history.pushState({}, '', '/tags');
  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ tags: { tag1: 5, tag2: 3 } })
  });

  await mountTags();

  expect(await screen.findByRole('link', { name: /tag1/ })).toBeTruthy();
  expect(screen.getByRole('link', { name: /tag2/ })).toBeTruthy();
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringMatching(/\/posts\/tags$/),
    expect.objectContaining({ method: 'get' })
  );
});

it('fetches tag posts when the selected tag changes and returns to tag counts when cleared', async () => {
  window.history.pushState({}, '', '/tags');
  global.fetch = vi.fn()
    .mockResolvedValueOnce({
      json: () => Promise.resolve({ tags: { react: 2 } })
    })
    .mockResolvedValueOnce({
      json: () => Promise.resolve({ posts: [] })
    })
    .mockResolvedValueOnce({
      json: () => Promise.resolve({ tags: { javascript: 3 } })
    });

  const view = await mountTags();
  expect(await screen.findByRole('link', { name: /react/ })).toBeTruthy();

  window.history.pushState({}, '', '/tags?tag=react');
  view.rerender(tagsTree('?tag=react'));

  expect(await screen.findByRole('heading', { name: 'Tag: react' })).toBeTruthy();
  expect(global.fetch).toHaveBeenLastCalledWith(
    expect.stringMatching(/\/posts\/tags\/react$/),
    expect.objectContaining({ method: 'get' })
  );
  expect(screen.queryByRole('link', { name: /javascript/ })).toBeNull();

  window.history.pushState({}, '', '/tags');
  view.rerender(tagsTree(''));

  expect(await screen.findByRole('link', { name: /javascript/ })).toBeTruthy();
});

it('logs failures when loading tag counts and posts', async () => {
  const error = new Error('Tag request failed');
  const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = vi.fn().mockRejectedValue(error);
  window.history.pushState({}, '', '/tags');

  try {
    const tagCounts = await mountTags();
    await waitFor(() => expect(errorLog).toHaveBeenCalledWith(error));
    tagCounts.unmount();

    window.history.pushState({}, '', '/tags?tag=react');
    global.fetch.mockClear();
    await mountTags('?tag=react');
    await waitFor(() => expect(errorLog).toHaveBeenCalledTimes(2));

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/posts\/tags\/react$/),
      expect.objectContaining({ method: 'get' })
    );
  } finally {
    errorLog.mockRestore();
  }
});
