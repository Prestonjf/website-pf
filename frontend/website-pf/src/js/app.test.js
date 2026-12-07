import React from 'react';
import renderer from 'react-test-renderer';
import { BrowserRouter } from "react-router-dom";
import App from './app.js';
import 'bootstrap/dist/css/bootstrap.min.css';

const originalGetElementById = document.getElementById;

beforeEach(() => {
  document.getElementById = jest.fn((id) => {
    if (id === 'content') {
      return { style: {} };
    }

    if (id === 'app-footer') {
      return { clientHeight: 0 };
    }

    return null;
  });
});

afterEach(() => {
  document.getElementById = originalGetElementById;
});

it('renders the web application', () => {
  let component;

  renderer.act(() => {
    component = renderer.create(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );
  });

  expect(component.toJSON()).toBeTruthy();
});
