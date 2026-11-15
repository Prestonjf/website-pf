import React from 'react';
import renderer from 'react-test-renderer';
import { BrowserRouter } from "react-router-dom";
import Tags from './tags.js';

it('renders tags', () => {
  let component;
  const tags = {
    tag1: 5,
    tag2: 3
  };

  renderer.act(() => {
    component = renderer.create(
      <BrowserRouter>
      <Tags location={{ pathname: '/' }} />
      </BrowserRouter>
    );
  });

  const tagsInstance = component.root.findByType(Tags).instance;
  renderer.act(() => {
    tagsInstance.setState({ tags: tags });
  });

  expect(component.toJSON()).toBeTruthy();

  const renderedTagLinks = component.root.findAllByType('a');
  const renderedTagNames = renderedTagLinks
    .map((link) => link.children.join(''))
    .filter((name) => name !== '');
  expect(renderedTagNames).toEqual(expect.arrayContaining(['tag1', 'tag2']));
});
