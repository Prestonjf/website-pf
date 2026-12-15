import { vi } from 'vitest';
import React from 'react';
import renderer from 'react-test-renderer';
import { BrowserRouter, Link } from 'react-router-dom';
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
    React.createElement('input', props),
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
});

it('renders nothing for unsupported modal types', () => {
  let component;
  renderer.act(() => {
    component = renderer.create(<CommonModal type="unsupported" />);
  });

  expect(component.toJSON()).toBeNull();
});

it('loads and updates cookie preferences when the modal is opened', () => {
  localStorage.setItem('cookie-consent-session-accepted', 'true');
  localStorage.setItem('cookie-consent-persistant-accepted', 'false');

  let component;
  renderer.act(() => {
    component = renderer.create(
      <BrowserRouter>
        <CommonModal type="cookiepreferences" />
      </BrowserRouter>
    );
  });

  const modal = component.root.findByType(CommonModal).instance;
  expect(modal.state.showHide).toBe(false);

  const preventDefault = vi.fn();
  renderer.act(() => {
    component.root.findByType(Link).props.onClick({ preventDefault });
  });

  expect(modal.state).toMatchObject({
    showHide: true,
    sessionAccepted: true,
    persistantAccepted: false
  });
  expect(preventDefault).toHaveBeenCalled();

  renderer.act(() => {
    component.root.findByProps({ id: 'cookie-consent-persistant-accepted' }).props.onChange({
      target: {
        id: 'cookie-consent-persistant-accepted',
        checked: true
      }
    });
  });

  expect(localStorage.getItem('cookie-consent-persistant-accepted')).toBe('true');
  expect(modal.state).toMatchObject({
    sessionAccepted: true,
    persistantAccepted: true
  });

  renderer.act(() => {
    modal.handleModalShowHide();
  });
  expect(modal.state).toMatchObject({ showHide: false, persistantAccepted: true });

  renderer.act(() => {
    modal.handleModalShowHide();
  });

  renderer.act(() => {
    component.root.findByProps({ id: 'cookie-consent-session-accepted' }).props.onChange({
      target: {
        id: 'cookie-consent-session-accepted',
        checked: false
      }
    });
    component.root.findByProps({ id: 'cookie-consent-persistant-accepted' }).props.onChange({
      target: {
        id: 'cookie-consent-persistant-accepted',
        checked: false
      }
    });
    component.root.findByProps({ 'data-testid': 'modal-ok' }).props.onClick();
  });

  expect(localStorage.getItem('cookie-consent-session-accepted')).toBe('false');
  expect(localStorage.getItem('cookie-consent-persistant-accepted')).toBe('false');
  expect(modal.state).toMatchObject({
    showHide: false,
    sessionAccepted: false,
    persistantAccepted: false
  });

  renderer.act(() => {
    component.root.findByType(Link).props.onClick({ preventDefault });
  });
  renderer.act(() => {
    component.root.findByProps({ className: 'modal-header ' }).props.onClick();
  });

  expect(modal.state.showHide).toBe(false);

  renderer.act(() => {
    component.root.findByType(Link).props.onClick({ preventDefault });
  });
  renderer.act(() => {
    component.root.findByProps({ id: 'modal-hide' }).props.onClick();
  });

  expect(modal.state.showHide).toBe(false);
});
