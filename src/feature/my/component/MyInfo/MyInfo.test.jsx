import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';

import MyInfo from './MyInfo';

jest.mock(
  '@snorose/icons',
  () => ({
    IconChevronRight: () => null,
    IconPointCircle: () => null,
  }),
  { virtual: true }
);
jest.mock('@/shared/component', () => ({ Badge: () => null }));

test.each([
  [6, 'RELEGATION', '일반강등'],
  [6, 'BLACKLIST', '영구강등'],
  [6, 'relegation', '일반강등'],
  [6, 'blacklist', '영구강등'],
  [2, null, '정회원'],
])(
  'displays the membership label for role %s and type %s',
  (userRoleId, blacklistType, label) => {
    renderMyInfo(userRoleId, blacklistType);

    expect(screen.getByText('24학번')).toBeVisible();
    expect(screen.getByText(label)).toBeVisible();
  }
);

test.each([null, undefined])(
  'hides the label for a demoted member with type %s',
  (blacklistType) => {
    renderMyInfo(6, blacklistType);

    expect(screen.getByText('24학번')).toBeVisible();
    expect(screen.queryByText(/강등/)).not.toBeInTheDocument();
  }
);

function renderMyInfo(userRoleId, blacklistType) {
  return render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <MyInfo
        userInfo={{
          userRoleId,
          blacklistType,
          studentNumber: '2412345',
          balance: 0,
        }}
      />
    </MemoryRouter>
  );
}
