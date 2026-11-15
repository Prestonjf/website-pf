import React from 'react';
import renderer from 'react-test-renderer';
import CommonPost from './common-post.js';

it('renders fetched common post content', async () => {
  const originalFetch = global.fetch;
  const originalWebUrl = process.env.REACT_APP_WEB_URL;

  process.env.REACT_APP_WEB_URL = 'https://example.com';
  global.fetch = jest.fn().mockResolvedValue({
    text: () => Promise.resolve('<p>Privacy policy text</p>')
  });

  try {
    let component;
    await renderer.act(async () => {
      component = renderer.create(<CommonPost />);
      await Promise.resolve();
    });

    const postContent = component.root.findByProps({ id: 'postContent' });
    expect(postContent.props.dangerouslySetInnerHTML.__html).toContain('Privacy policy text');
  } finally {
    global.fetch = originalFetch;
    process.env.REACT_APP_WEB_URL = originalWebUrl;
  }
});
