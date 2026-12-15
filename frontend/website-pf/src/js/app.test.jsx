import { vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import App from './app.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

function renderApp() {
  return render(
    <BrowserRouter>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </BrowserRouter>
  );
}

it('renders the web application', () => {
  renderApp();

  expect(screen.getByRole('main')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
});

it('resizes the content area and records accepted cookie preferences', () => {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function () {
    return this.id === 'app-footer' ? 37 : 0;
  });
  renderApp();

  expect(document.getElementById('content').style.paddingBottom).toBe('37px');

  fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

  expect(localStorage.getItem('cookies-policy-notice-accepted')).toBe('true');
  expect(localStorage.getItem('cookie-consent-essential-accepted')).toBe('true');
  expect(localStorage.getItem('cookie-consent-session-accepted')).toBe('true');
  expect(localStorage.getItem('cookie-consent-persistant-accepted')).toBe('true');
  expect(document.getElementById('cookiePolicyNotification').style.display).toBe('none');
});

it('records declined optional cookie preferences and hides the notice', () => {
  renderApp();

  fireEvent.click(screen.getByRole('button', { name: 'Decline' }));

  expect(localStorage.getItem('cookie-consent-essential-accepted')).toBe('true');
  expect(localStorage.getItem('cookie-consent-session-accepted')).toBe('false');
  expect(localStorage.getItem('cookie-consent-persistant-accepted')).toBe('false');
  expect(document.getElementById('cookiePolicyNotification').style.display).toBe('none');
});

it('does not render the cookie notice after the choice has been saved', () => {
  localStorage.setItem('cookies-policy-notice-accepted', 'true');
  renderApp();

  expect(screen.queryByText(/We use cookies on our website/)).toBeNull();
});
