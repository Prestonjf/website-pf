import React from 'react';
import renderer from 'react-test-renderer';
import { BrowserRouter } from 'react-router-dom';
import Home from './home.js';

const originalFetch = global.fetch;
const originalWebUrl = process.env.REACT_APP_WEB_URL;

afterEach(() => {
  global.fetch = originalFetch;
  if (originalWebUrl === undefined) {
    delete process.env.REACT_APP_WEB_URL;
  } else {
    process.env.REACT_APP_WEB_URL = originalWebUrl;
  }
});

async function mountHome(history = { push: jest.fn() }) {
  let component;
  await renderer.act(async () => {
    component = renderer.create(
      <BrowserRouter>
        <Home history={history} />
      </BrowserRouter>
    );
    await new Promise(resolve => setImmediate(resolve));
  });
  return component;
}

it('loads featured posts and skips missing or failed post configurations', async () => {
  process.env.REACT_APP_WEB_URL = 'https://example.com';
  const errorLog = jest.spyOn(console, 'log').mockImplementation(() => {});
  global.fetch = jest.fn()
    .mockResolvedValueOnce({
      text: () => Promise.resolve('featured:\n  - first\n  - missing-id\n  - failed')
    })
    .mockResolvedValueOnce({
      text: () => Promise.resolve('id: first\nname: Featured Post\n')
    })
    .mockResolvedValueOnce({
      text: () => Promise.resolve('name: Missing ID\n')
    })
    .mockRejectedValueOnce(new Error('Post configuration unavailable'));

  try {
    const component = await mountHome();
    const home = component.root.findByType(Home).instance;

    expect(home.state.posts).toEqual([{ id: 'first', name: 'Featured Post' }]);
    expect(global.fetch).toHaveBeenNthCalledWith(
      1,
      'https://example.com/config/featured.yml',
      { method: 'get', cache: 'reload' }
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      'https://example.com/posts/first/config.yml',
      { cache: 'reload' }
    );
    expect(errorLog).toHaveBeenCalled();
  } finally {
    errorLog.mockRestore();
  }
});

it('submits an encoded search and clears the search value', async () => {
  process.env.REACT_APP_WEB_URL = 'https://example.com';
  global.fetch = jest.fn().mockResolvedValue({
    text: () => Promise.resolve('featured: []')
  });
  const history = { push: jest.fn() };
  const component = await mountHome(history);
  const home = component.root.findByType(Home).instance;

  renderer.act(() => {
    home.handleSearchChange({ target: { value: 'react & python' } });
  });

  const preventDefault = jest.fn();
  renderer.act(() => {
    home.submitSearchForm({ preventDefault });
  });

  expect(history.push).toHaveBeenCalledWith('/search?q=react%20%26%20python');
  expect(preventDefault).toHaveBeenCalled();
  expect(home.state.searchValue).toBe('');
});

it('logs and returns an empty list when the featured configuration request fails', async () => {
  process.env.REACT_APP_WEB_URL = 'https://example.com';
  const error = new Error('Featured configuration unavailable');
  const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = jest.fn().mockRejectedValue(error);

  try {
    const component = await mountHome();
    const home = component.root.findByType(Home).instance;

    expect(home.state.posts).toEqual([]);
    expect(errorLog).toHaveBeenCalledWith(error);
  } finally {
    errorLog.mockRestore();
  }
});

it('returns an empty featured list when the configuration body cannot be read', async () => {
  process.env.REACT_APP_WEB_URL = 'https://example.com';
  const error = new Error('Invalid response body');
  const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = jest.fn().mockResolvedValue({
    text: () => Promise.reject(error)
  });

  try {
    const component = await mountHome();
    const home = component.root.findByType(Home).instance;

    expect(home.state.posts).toEqual([]);
    expect(errorLog).toHaveBeenCalledWith(error);
  } finally {
    errorLog.mockRestore();
  }
});
