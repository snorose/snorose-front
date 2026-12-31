import { useLoaderData } from 'react-router-dom';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import { QUERY_KEY } from '@/shared/constant';
import { useAuth, useToast } from '@/shared/hook';

import { updatePoint } from '@/apis';

import AttendancePage from './AttendancePage';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLoaderData: jest.fn(),
}));
jest.mock(
  '@snorose/icons',
  () => ({ IconPointCircle: () => <svg aria-hidden='true' /> }),
  { virtual: true }
);
jest.mock('@/shared/component', () => ({
  BackAppBar: () => null,
  FetchLoadingOverlay: () => null,
}));
jest.mock('@/shared/hook', () => ({
  useAuth: jest.fn(),
  useToast: jest.fn(),
}));
jest.mock('@/feature/alert/component', () => ({ SettingItem: () => null }));
jest.mock('@/feature/attendance/component', () => ({ Calendar: () => null }));
jest.mock('@/feature/attendance/lib/confetti', () => ({
  fireConfetti: jest.fn(),
}));
jest.mock('@/apis', () => ({ updatePoint: jest.fn() }));

const CHECK_IN_BUTTON = '출석하고 포인트 받기';
const DONE_BUTTON = '오늘 출석을 완료했어요';

const toast = { success: jest.fn(), error: jest.fn() };

const renderPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidateSpy = jest
    .spyOn(queryClient, 'invalidateQueries')
    .mockResolvedValue(undefined);

  render(
    <QueryClientProvider client={queryClient}>
      <AttendancePage />
    </QueryClientProvider>
  );

  return { invalidateSpy };
};

beforeEach(() => {
  jest.clearAllMocks();
  useLoaderData.mockReturnValue({ attendance: false });
  useAuth.mockReturnValue({
    userInfo: { encryptedUserId: 'encrypted-user' },
    status: 'authenticated',
  });
  useToast.mockReturnValue({ toast });
});

describe('AttendancePage 출석 버튼', () => {
  it('출석 성공 시 이번 달 출석 쿼리만 v5 객체 문법으로 무효화하고 완료 상태가 된다', async () => {
    updatePoint.mockResolvedValue({ status: 200 });
    const { invalidateSpy } = renderPage();

    fireEvent.click(screen.getByRole('button', { name: CHECK_IN_BUTTON }));

    const today = new Date();
    await waitFor(() =>
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: [
          QUERY_KEY.attendance,
          today.getFullYear(),
          today.getMonth() + 1,
        ],
      })
    );
    expect(updatePoint).toHaveBeenCalledWith(
      expect.objectContaining({ encryptedUserId: 'encrypted-user' })
    );
    expect(
      await screen.findByRole('button', { name: DONE_BUTTON })
    ).toBeDisabled();
  });

  it('429 응답이면 서버 메시지를 토스트로 띄우고 버튼을 다시 활성화한다', async () => {
    updatePoint.mockRejectedValue({
      response: { status: 429, data: { message: '요청이 너무 많아요' } },
    });
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: CHECK_IN_BUTTON }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('요청이 너무 많아요')
    );
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: CHECK_IN_BUTTON })
      ).toBeEnabled()
    );
  });

  it('타임아웃으로 response가 없어도 TypeError 없이 지연 안내 토스트를 띄운다', async () => {
    updatePoint.mockRejectedValue({ code: 'ECONNABORTED' });
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: CHECK_IN_BUTTON }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        '응답이 지연되고 있어요. 잠시 후 다시 시도해주세요'
      )
    );
  });

  it('응답도 코드도 없는 네트워크 오류면 일반 실패 안내 토스트를 띄운다', async () => {
    updatePoint.mockRejectedValue(new Error('Network Error'));
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: CHECK_IN_BUTTON }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        '출석체크에 실패했어요. 잠시 후 다시 시도해주세요'
      )
    );
  });

  it('요청 중 빠르게 연속 클릭해도 POST는 한 번만 보낸다', async () => {
    let resolveRequest;
    updatePoint.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );
    renderPage();

    const button = screen.getByRole('button', { name: CHECK_IN_BUTTON });
    // 한 act 안에서 연속 클릭하면 재렌더(disabled 반영) 전에 같은 핸들러가 다시 호출된다.
    // state 기반 disabled로는 못 막는 구간이라, 동기 ref lock만 이 테스트를 통과시킨다.
    act(() => {
      button.click();
      button.click();
      button.click();
    });

    expect(updatePoint).toHaveBeenCalledTimes(1);

    resolveRequest({ status: 200 });
    await screen.findByRole('button', { name: DONE_BUTTON });
  });

  it.each([
    ['userInfo 로딩 중', { userInfo: {}, status: 'loading' }],
    ['encryptedUserId 미로딩', { userInfo: {}, status: 'authenticated' }],
  ])('%s이면 버튼이 비활성화되고 POST를 보내지 않는다', (_, auth) => {
    useAuth.mockReturnValue(auth);
    renderPage();

    const button = screen.getByRole('button', { name: CHECK_IN_BUTTON });
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(updatePoint).not.toHaveBeenCalled();
  });

  it('로더가 null을 반환해도 페이지가 깨지지 않고 출석 버튼을 보여준다', () => {
    useLoaderData.mockReturnValue(null);
    renderPage();

    expect(
      screen.getByRole('button', { name: CHECK_IN_BUTTON })
    ).toBeInTheDocument();
  });
});
