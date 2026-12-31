import {
  mockAllIsIntersecting,
  setupIntersectionMocking,
} from 'react-intersection-observer/test-utils';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';

import { authAxios } from '@/axios';

import PointLogListPage from './PointLogListPage';

jest.mock('@/axios', () => ({ authAxios: { get: jest.fn() } }));
jest.mock('@/apis', () => ({
  getPointLogs: jest.requireActual('@/apis/point').getPointLogs,
}));
jest.mock('@/shared/hook', () => ({
  useAuth: () => ({ userInfo: {} }),
  useSuspenseInfiniteScroll: jest.requireActual(
    '@/shared/hook/useSuspenseInfiniteScroll'
  ).default,
}));
jest.mock('@/shared/constant', () => ({
  QUERY_KEY: { pointHistory: 'pointHistory' },
}));
jest.mock('@/shared/component', () => ({
  BackAppBar: () => null,
  FetchLoading: ({ children }) => <p>{children}</p>,
  InfiniteScrollSentinel: jest.requireActual(
    '@/shared/component/InfiniteScrollSentinel/InfiniteScrollSentinel'
  ).default,
  ServerErrorFallback: ({ reset }) => (
    <button type='button' onClick={reset}>
      다시 시도
    </button>
  ),
}));
jest.mock('@/feature/my/component', () => ({
  PointLog: jest.requireActual('@/feature/my/component/PointLog/PointLog')
    .default,
  PointLogList: jest.requireActual(
    '@/feature/my/component/PointLogList/PointLogList'
  ).default,
  PointLogListErrorFallback: jest.requireActual(
    '@/feature/my/component/PointLogList/PointLogListErrorFallback'
  ).default,
}));
jest.mock(
  '@snorose/icons',
  () => ({
    IconMultiHeartMinusCircle: (props) => <svg {...props} />,
    IconMultiHeartPlusCircle: (props) => <svg {...props} />,
    IconMultiPointCircle: (props) => <svg {...props} />,
  }),
  { virtual: true }
);

const firstLog = {
  id: 10,
  difference: -2,
  category: 'ADMIN_POST_DELETE',
  sourceId: 20,
  source: 'POST',
  sourceDetail: '게시글 제목',
  createdAt: '2025-04-15T00:45:59.895227',
};

function pointPage(data, hasNext = false) {
  return {
    data: {
      isSuccess: true,
      code: 1000,
      message: '요청에 성공하였습니다.',
      result: { data, hasNext },
    },
  };
}

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });

  render(
    <QueryClientProvider client={client}>
      <PointLogListPage />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  setupIntersectionMocking(jest.fn);
  authAxios.get.mockReset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

it('포인트 내역을 표시하고 마지막 항목에서 다음 페이지를 조회한다', async () => {
  const nextLog = {
    ...firstLog,
    id: 11,
    difference: 1,
    category: 'COMMENT_CREATE',
    source: 'COMMENT',
    sourceDetail: null,
  };
  authAxios.get.mockImplementation(async (_url, { params }) => {
    if (params.page === 0) return pointPage([firstLog], true);
    if (params.page === 1) return pointPage([nextLog]);
    throw new Error('마지막 페이지 이후에는 조회하지 않아야 합니다.');
  });

  renderPage();

  expect(screen.getByText('불러오는 중')).toBeVisible();
  expect(await screen.findByText('게시글 제목')).toBeVisible();
  expect(screen.getByText('-2')).toBeVisible();
  expect(authAxios.get).toHaveBeenNthCalledWith(1, '/v1/points/log', {
    params: { page: 0 },
  });

  mockAllIsIntersecting(true);

  expect(await screen.findByText('댓글 작성')).toBeVisible();
  expect(screen.getByText('게시글 제목')).toBeVisible();
  expect(screen.getByText('+1')).toBeVisible();
  expect(authAxios.get).toHaveBeenCalledWith('/v1/points/log', {
    params: { page: 1 },
  });
  expect(authAxios.get).not.toHaveBeenCalledWith('/v1/points/log', {
    params: { page: 2 },
  });
});

it('조회에 성공해도 결과가 빈 배열이면 빈 내역 안내를 표시한다', async () => {
  authAxios.get.mockResolvedValueOnce(pointPage([]));
  renderPage();
  expect(await screen.findByText('적립된 포인트 내역이 없어요')).toBeVisible();
});

it('404 응답이면 빈 내역 안내를 표시한다', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  authAxios.get.mockRejectedValueOnce({
    isAxiosError: true,
    response: { status: 404 },
  });
  renderPage();
  expect(await screen.findByText('적립된 포인트 내역이 없어요')).toBeVisible();
});

it('서버 오류 이후 다시 시도하면 첫 페이지를 조회한다', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  authAxios.get
    .mockRejectedValueOnce({ isAxiosError: true, response: { status: 500 } })
    .mockResolvedValueOnce(pointPage([firstLog]));

  renderPage();
  fireEvent.click(await screen.findByRole('button', { name: '다시 시도' }));

  expect(await screen.findByText('게시글 제목')).toBeVisible();
  expect(authAxios.get).toHaveBeenNthCalledWith(2, '/v1/points/log', {
    params: { page: 0 },
  });
});
