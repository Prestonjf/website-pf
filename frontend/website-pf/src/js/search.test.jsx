import { vi } from 'vitest';
import React from 'react';
import renderer from 'react-test-renderer';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import Search from './search.jsx';

it('renders search results', async () => {
  const originalFetch = global.fetch;
  const originalPath = window.location.pathname + window.location.search;

  window.history.pushState({}, '', '/search?q=react');
  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ posts: [] })
  });

  try {
    let component;
    await renderer.act(async () => {
      component = renderer.create(
        <BrowserRouter>
          <HelmetProvider>
            <Search location={{ pathname: '/search', search: '?q=react' }} />
          </HelmetProvider>
        </BrowserRouter>
      );
      await Promise.resolve();
    });

    expect(component.toJSON()).toBeTruthy();

    const title = component.root.findByProps({ className: 'post-title' });
    const titleText = title.children.filter((child) => typeof child === 'string').join('').trim();
    expect(titleText).toContain('Post Search Results');

    const searchHeading = component.root.findByType('h5');
    const headingText = searchHeading.children.join('').trim();
    expect(headingText).toBe('Search: react');
  } finally {
    window.history.pushState({}, '', originalPath);
    global.fetch = originalFetch;
  }
});
