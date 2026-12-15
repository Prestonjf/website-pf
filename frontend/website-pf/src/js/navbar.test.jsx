import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AppNavbar from './navbar.jsx';

afterEach(() => {
  window.history.pushState({}, '', '/');
});

function renderNavbar() {
  return render(
    <BrowserRouter>
      <AppNavbar />
    </BrowserRouter>
  );
}

it('encodes a search query, navigates, and clears the search field', () => {
  renderNavbar();

  const search = screen.getByPlaceholderText('Search...');
  fireEvent.change(search, { target: { value: 'react & python' } });
  fireEvent.submit(search.closest('form'));

  expect(window.location.pathname).toBe('/search');
  expect(new URLSearchParams(window.location.search).get('q')).toBe('react & python');
  expect(search.value).toBe('');
});

it('opens and closes the navigation menu and closes it after selecting a route', async () => {
  renderNavbar();

  const menu = document.getElementById('basic-navbar-nav');
  const toggle = document.querySelector('[aria-controls="basic-navbar-nav"]');

  fireEvent.click(toggle);
  await waitFor(() => expect(menu.classList.contains('show')).toBe(true));

  fireEvent.click(toggle);
  await waitFor(() => expect(menu.classList.contains('show')).toBe(false));

  fireEvent.click(toggle);
  fireEvent.click(screen.getByRole('link', { name: 'Tags' }));
  await waitFor(() => expect(menu.classList.contains('show')).toBe(false));
  expect(window.location.pathname).toBe('/tags');
});
