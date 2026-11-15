import React from 'react';
import renderer from 'react-test-renderer';
import { BrowserRouter } from "react-router-dom";
import Post from './post.js';

it('renders post', () => {
  let component;
  const postObj = {
    id: 1,
    name: "Test Post",
    author: { name: "Author" },
    createdDate: "2024-01-01T00:00:00Z",
    html: "<p>Test content</p>",
    tags: ["tag1", "tag2"],
    primaryImageFile: "",
    updatedDate: null,
  };

  renderer.act(() => {
    component = renderer.create(
      <BrowserRouter>
      <Post location={{ pathname: '/' }} />
      </BrowserRouter>
    );
  });

  // Set the post into the Post component's state so it renders title/author
  const postInstance = component.root.findByType(Post).instance;
  renderer.act(() => {
    postInstance.setState({ post: postObj });
  });

  expect(component.toJSON()).toBeTruthy();

  const title = component.root.findByProps({ className: 'post-title' });
  const titleText = title.children.filter(c => typeof c === 'string').join('').trim();
  expect(titleText).toBe('Test Post');

  const small = component.root.findByProps({ className: 'small' });
  const smallText = small.children.filter(c => typeof c === 'string').join('').trim();
  expect(smallText).toContain('Author');
});

it('componentDidMount fetches post when path starts with /post/', async () => {
  const yamlStr = `id: 1
name: Test Post
author:
  name: Author
htmlFile: post.html
primaryImageFile: ""
createdDate: "2024-01-01T00:00:00Z"
`;
  const htmlStr = '<p>Fetched content</p>';

  const originalFetch = global.fetch;
  const fetchMock = jest.fn()
    .mockResolvedValueOnce({ text: () => Promise.resolve(yamlStr) })
    .mockResolvedValueOnce({ text: () => Promise.resolve(htmlStr) });
  global.fetch = fetchMock;

  let component;
  await renderer.act(async () => {
    component = renderer.create(
      <BrowserRouter>
        <Post location={{ pathname: '/post/1' }} />
      </BrowserRouter>
    );
    // wait for the component's fetch promise chain to resolve and update state
    await new Promise(resolve => setImmediate(resolve));
  });

  const postInstance = component.root.findByType(Post).instance;
  expect(postInstance.state.post).toBeTruthy();
  expect(postInstance.state.post.name).toBe('Test Post');
  expect(postInstance.state.post.html).toBe(htmlStr);

  global.fetch = originalFetch;
});
