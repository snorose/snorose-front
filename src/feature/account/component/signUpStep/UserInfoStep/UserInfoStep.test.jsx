import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import UserInfoStep from './UserInfoStep';

jest.mock(
  '@snorose/icons',
  () => ({
    IconArrowLeft: () => null,
    IconChevronRight: () => null,
    IconMultiCheckBlueCircle: () => null,
    IconMultiCheckGreyCircle: () => null,
  }),
  { virtual: true }
);

jest.mock('@/apis', () => ({ useRegister: () => jest.fn() }));

jest.mock('@/shared/component', () => ({
  Dropdown: () => null,
  ErrorMessage: ({ children }) => children,
  Label: ({ children }) => children,
  NewButton: ({ children, ...props }) => <button {...props}>{children}</button>,
  NumberInput: () => null,
  TextInput: () => null,
}));

it('선택 동의 약관을 열 수 있고, 동의하지 않아도 가입을 계속할 수 있다', () => {
  render(
    <MemoryRouter>
      <UserInfoStep
        formData={{
          nickname: '스노로즈',
          studentNumber: '1234567',
          major: '영어영문학부',
          birthday: '2000-01-01',
        }}
      />
    </MemoryRouter>
  );

  userEvent.click(
    screen.getByText('개인정보 수집 및 이용 동의', { exact: true })
  );
  expect(screen.getByRole('button', { name: '다음으로' })).toBeEnabled();
  expect(screen.getByLabelText(/선택.*서비스 이용 분석/)).not.toBeChecked();

  userEvent.click(
    screen.getByRole('button', { name: /서비스 이용 분석.*약관 보기/ })
  );
  expect(
    screen.getByRole('heading', { name: '주요사항 요약' })
  ).toBeInTheDocument();

  userEvent.click(screen.getByRole('button', { name: '동의하고 계속하기' }));
  expect(
    screen.queryByRole('heading', { name: '주요사항 요약' })
  ).not.toBeInTheDocument();
  expect(screen.getByLabelText(/선택.*서비스 이용 분석/)).toBeChecked();
});
