import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ROUTE } from '@/shared/constant';
import { ModalProvider } from '@/shared/context';

import { OptionalConsentPage, OptionalConsentTermsPage } from '@/page/user';

jest.mock('@snorose/icons', () => ({ IconMultiInfoCircle: () => null }), {
  virtual: true,
});

jest.mock('@/shared/component', () => ({
  BackAppBar: () => null,
  CloseAppBar: ({ onClose }) => (
    <button type='button' onClick={onClose}>
      닫기
    </button>
  ),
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

it('자세히 보기에서 선택 동의 약관을 열고 돌아와도 동의 상태를 유지한다', () => {
  render(
    <MemoryRouter initialEntries={[ROUTE.mypageOptionalConsent]}>
      <ModalProvider>
        <Routes>
          <Route
            path={ROUTE.mypageOptionalConsent}
            element={<OptionalConsentPage />}
          >
            <Route
              path={ROUTE.mypageOptionalConsentTerms}
              element={<OptionalConsentTermsPage />}
            />
          </Route>
        </Routes>
      </ModalProvider>
    </MemoryRouter>
  );

  userEvent.click(screen.getByRole('switch'));
  userEvent.click(screen.getByRole('link', { name: '자세히 보기' }));
  expect(
    screen.getByRole('heading', {
      level: 1,
      name: '서비스 이용 분석을 위한 개인정보 수집 및 이용',
    })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', {
      name: '5. 동의 철회 및 서비스 이용 분석 설정 변경',
    })
  ).toBeInTheDocument();

  userEvent.click(screen.getByRole('button', { name: '닫기' }));
  expect(screen.getByRole('switch')).toBeChecked();
});
