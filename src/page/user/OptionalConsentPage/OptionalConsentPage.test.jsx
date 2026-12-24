import { MemoryRouter } from 'react-router-dom';

import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ModalProvider } from '@/shared/context';

import OptionalConsentPage from './OptionalConsentPage';

jest.mock('@snorose/icons', () => ({ IconMultiInfoCircle: () => null }), {
  virtual: true,
});

jest.mock('@/shared/component', () => ({
  BackAppBar: () => null,
  Chip: ({ name }) => name,
  Switch: jest.requireActual('@/shared/component/form/Switch/Switch').default,
  ConfirmModal: jest.requireActual(
    '@/shared/component/modal/ConfirmModal/ConfirmModal'
  ).default,
  DimModalLayout: jest.requireActual(
    '@/shared/component/modal/DimModalLayout/DimModalLayout'
  ).default,
}));

it('철회를 취소하면 동의를 유지하고, 확인하면 토글을 끈다', () => {
  const modalRoot = document.createElement('div');
  modalRoot.id = 'modal';
  document.body.append(modalRoot);

  try {
    render(
      <MemoryRouter>
        <ModalProvider>
          <OptionalConsentPage />
        </ModalProvider>
      </MemoryRouter>
    );

    const toggle = screen.getByRole('switch');
    expect(toggle).not.toBeChecked();

    userEvent.click(toggle);
    expect(toggle).toBeChecked();
    expect(screen.queryByRole('button', { name: '동의 철회' })).toBeNull();

    userEvent.click(toggle);
    expect(toggle).toBeChecked();
    userEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(toggle).toBeChecked();

    userEvent.click(toggle);
    userEvent.click(screen.getByRole('button', { name: '동의 철회' }));
    expect(toggle).not.toBeChecked();
    expect(screen.queryByRole('button', { name: '동의 철회' })).toBeNull();
  } finally {
    cleanup();
    modalRoot.remove();
  }
});
