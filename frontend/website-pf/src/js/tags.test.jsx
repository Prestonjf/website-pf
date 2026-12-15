import { vi } from 'vitest';
import React from 'react';
import renderer from 'react-test-renderer';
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
  let component;
  await renderer.act(async () => {
    component = renderer.create(tagsTree(search));
    await new Promise(resolve => setImmediate(resolve));
  });
  return component;
}

it('fetches and renders tag counts when no tag is selected', async () => {
  window.history.pushState({}, '', '/tags');
  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ tags: { tag1: 5, tag2: 3 } })
  });

  const component = await mountTags();
  const tagsInstance = component.root.findByType(Tags).instance;

  expect(tagsInstance.state.tags).toEqual({ tag1: 5, tag2: 3 });
  expect(component.toJSON()).toBeTruthy();

  const renderedTagNames = component.root.findAllByType('a')
    .map(link => link.children.join(''))
    .filter(name => name !== '');
  expect(renderedTagNames).toEqual(expect.arrayContaining(['tag1', 'tag2']));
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

  const component = await mountTags();
  const tagsInstance = component.root.findByType(Tags).instance;

  window.history.pushState({}, '', '/tags?tag=react');
  await renderer.act(async () => {
    component.update(tagsTree('?tag=react'));
    await new Promise(resolve => setImmediate(resolve));
  });

  expect(tagsInstance.state.tag).toBe('react');
  expect(tagsInstance.state.posts).toEqual([]);
  expect(tagsInstance.state.tags).toEqual([]);
  expect(global.fetch).toHaveBeenLastCalledWith(
    expect.stringMatching(/\/posts\/tags\/react$/),
    expect.objectContaining({ method: 'get' })
  );

  window.history.pushState({}, '', '/tags');
  await renderer.act(async () => {
    component.update(tagsTree(''));
    await new Promise(resolve => setImmediate(resolve));
  });

  expect(tagsInstance.state.posts).toBeNull();
  expect(tagsInstance.state.tags).toEqual({ javascript: 3 });
});

it('returns empty results and logs when tag requests fail', async () => {
  window.history.pushState({}, '', '/tags');
  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve({ tags: {} })
  });
  const component = await mountTags();
  const tagsInstance = component.root.findByType(Tags).instance;
  const error = new Error('Tag request failed');
  const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.reject(error)
  });

  try {
    await expect(tagsInstance.fetchTags()).resolves.toEqual([]);
    await expect(tagsInstance.fetchTagsPosts('react')).resolves.toEqual([]);

    expect(errorLog).toHaveBeenCalledWith(error);
    expect(errorLog).toHaveBeenCalledTimes(2);
  } finally {
    errorLog.mockRestore();
  }
});
