import { vi } from 'vitest';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CommonModal from './common-modal.jsx';

vi.mock('react-bootstrap', async () => {
  const React = await import('react');
  const Modal = ({ children, onHide, show }) => (
    show ? React.createElement(
      'div',
      null,
      React.createElement('button', { id: 'modal-hide', onClick: onHide }),
      children
    ) : null
  );
  Modal.Header = ({ children, className, onClick }) => React.createElement(
    'div',
    { className, onClick },
    children
  );
  Modal.Title = ({ children }) => React.createElement('div', null, children);
  Modal.Body = ({ children }) => React.createElement('div', null, children);
  Modal.Footer = ({ children }) => React.createElement('div', null, children);

  const Form = ({ children }) => React.createElement('form', null, children);
  Form.Check = ({ label, ...props }) => React.createElement(
    'label',
    null,
    React.createElement('input', {
      ...props,
      type: props.type === 'switch' ? 'checkbox' : props.type
    }),
    label
  );

  const Button = ({ children, onClick }) => React.createElement(
    'button',
    { onClick, 'data-testid': 'modal-ok' },
    children
  );

  return { Modal, Button, Form };
});

afterEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

it('renders nothing for unsupported modal types', () => {
  const { container } = render(<CommonModal type="unsupported" />);

  expect(container.firstChild).toBeNull();
});

it('loads and updates cookie preferences when the modal is opened', () => {
  localStorage.setItem('cookie-consent-session-accepted', 'true');
  localStorage.setItem('cookie-consent-persistant-accepted', 'false');
  window.history.pushState({}, '', '/search');
  const { container } = render(
    <BrowserRouter>
      <CommonModal type="cookiepreferences" />
    </BrowserRouter>
  );

  fireEvent.click(screen.getByRole('link', { name: 'Cookie Preferences' }));

  const sessionCookies = screen.getByLabelText('Session Cookies');
  const persistantCookies = screen.getByLabelText('Persistant Cookies');
  expect(window.location.pathname).toBe('/search');
  expect(sessionCookies.checked).toBe(true);
  expect(persistantCookies.checked).toBe(false);

  fireEvent.click(persistantCookies);
  expect(localStorage.getItem('cookie-consent-persistant-accepted')).toBe('true');
  expect(screen.getByLabelText('Persistant Cookies').checked).toBe(true);

  fireEvent.click(screen.getByTestId('modal-ok'));
  expect(screen.queryByLabelText('Session Cookies')).toBeNull();

  fireEvent.click(screen.getByRole('link', { name: 'Cookie Preferences' }));
  fireEvent.click(screen.getByLabelText('Session Cookies'));
  fireEvent.click(screen.getByLabelText('Persistant Cookies'));
  fireEvent.click(screen.getByTestId('modal-ok'));

  expect(localStorage.getItem('cookie-consent-session-accepted')).toBe('false');
  expect(localStorage.getItem('cookie-consent-persistant-accepted')).toBe('false');
  expect(screen.queryByLabelText('Session Cookies')).toBeNull();

  fireEvent.click(screen.getByRole('link', { name: 'Cookie Preferences' }));
  fireEvent.click(container.querySelector('.modal-header'));
  expect(screen.queryByLabelText('Session Cookies')).toBeNull();

  fireEvent.click(screen.getByRole('link', { name: 'Cookie Preferences' }));
  fireEvent.click(container.querySelector('#modal-hide'));
  expect(screen.queryByLabelText('Session Cookies')).toBeNull();
});
