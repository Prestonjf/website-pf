import { vi } from 'vitest';
import React from 'react';
import renderer from 'react-test-renderer';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from "react-router-dom";
import App from './app.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';

const originalGetElementById = document.getElementById;

beforeEach(() => {
  document.getElementById = vi.fn((id) => {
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
        <HelmetProvider>
          <App />
        </HelmetProvider>
      </BrowserRouter>
    );
  });

  expect(component.toJSON()).toBeTruthy();
});
