/* eslint-disable testing-library/no-unnecessary-act -- Flush asynchronous status requests triggered by focus and mount. */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { AxiosError, AxiosHeaders } from 'axios';

import { defaultAxios } from '@/axios';

import { getMaintenanceStatus, setMaintenanceStatus } from '../config';
import {
  MAINTENANCE_STATUS_RESUME_COOLDOWN,
  MAINTENANCE_STATUS_STORAGE_KEY,
  refreshMaintenanceStatus,
} from '../status';
import MaintenanceGate from './MaintenanceGate';

jest.mock('@/apis/userInfo', () => ({ getMyPageUserInfo: jest.fn() }));
jest.mock(
  '@snorose/icons',
  () => ({
    IllustrationClipboardSearch: (props) => <svg {...props} />,
    IllustrationLogoSnoroseCloud: () => null,
  }),
  { virtual: true }
);

const inactive = {
  inProgress: false,
  endAt: null,
  imageUrl: null,
  noticeMessage: null,
};
const active = {
  inProgress: true,
  title: '정기 점검',
  endAt: '2026-11-25 19:00:00',
  imageUrl: 'https://example.com/notice.jpg',
  noticeMessage: '등록한 안내 문구',
};
const originalAdapter = defaultAxios.defaults.adapter;
let response;

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-11-25T18:59:30+09:00'));
  localStorage.clear();
  setMaintenanceStatus(inactive);
  response = active;
  defaultAxios.defaults.adapter = jest.fn(async (config) => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    data: { isSuccess: true, result: response },
  }));
});
afterEach(() => {
  defaultAxios.defaults.adapter = originalAdapter;
  jest.useRealTimers();
});

// 포커스 복귀 쿨다운이 지난 뒤 탭으로 돌아옵니다.
async function focusAfterResumeCooldown() {
  await act(async () =>
    jest.advanceTimersByTime(MAINTENANCE_STATUS_RESUME_COOLDOWN)
  );
  await act(async () => fireEvent.focus(window));
}

async function openPage() {
  await act(async () => {
    render(
      <MaintenanceGate>
        <button>서비스 화면</button>
      </MaintenanceGate>
    );
    fireEvent.focus(window);
  });
}

it('shows registered content to guests and restores service when the server ends maintenance', async () => {
  await openPage();
  expect(screen.getByText('등록한 안내 문구')).toBeVisible();
  expect(screen.getByRole('img', { name: '서버 점검 안내' })).toHaveAttribute(
    'src',
    active.imageUrl
  );
  expect(screen.getByRole('heading', { name: '정기 점검' })).toBeVisible();
  expect(
    screen.queryByRole('button', { name: '서비스 화면' })
  ).not.toBeInTheDocument();
  response = inactive;
  await focusAfterResumeCooldown();
  expect(screen.getByRole('button', { name: '서비스 화면' })).toBeVisible();
});

it('restores service at the configured end even when polling fails', async () => {
  await openPage();
  defaultAxios.defaults.adapter = jest
    .fn()
    .mockRejectedValue(new Error('offline'));
  await act(async () => jest.advanceTimersByTime(30000));
  expect(screen.getByRole('button', { name: '서비스 화면' })).toBeVisible();
  expect(screen.queryByText('등록한 안내 문구')).not.toBeInTheDocument();
});

it('replaces a service error with the maintenance notice instead of leaving the network error screen', async () => {
  response = inactive;
  await openPage();
  response = active;
  await act(async () => {
    await defaultAxios
      .get('/v1/example', {
        adapter: async (config) => {
          throw new AxiosError('maintenance', undefined, config, undefined, {
            config,
            status: 503,
            statusText: 'Unavailable',
            headers: new AxiosHeaders(),
            data: { code: 2135 },
          });
        },
      })
      .catch(() => {});
  });
  expect(getMaintenanceStatus().inProgress).toBe(true);
  expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
  expect(screen.getByText('등록한 안내 문구')).toBeVisible();
});

it.each(['before', 'after'])(
  'ignores an old inactive response arriving %s the new status response',
  async (order) => {
    const complete = [];
    defaultAxios.defaults.adapter = jest.fn(
      (config) =>
        new Promise((resolve) => {
          complete.push((result) =>
            resolve({
              config,
              status: 200,
              statusText: 'OK',
              headers: new AxiosHeaders(),
              data: { isSuccess: true, result },
            })
          );
        })
    );
    await openPage();
    expect(complete).toHaveLength(1);
    expect(screen.getByRole('button', { name: '서비스 화면' })).toBeVisible();

    await act(async () => {
      await defaultAxios
        .get('/v1/example', {
          adapter: async (config) => {
            throw new AxiosError('maintenance', undefined, config, undefined, {
              config,
              status: 503,
              statusText: 'Unavailable',
              headers: new AxiosHeaders(),
              data: { code: 2135 },
            });
          },
        })
        .catch(() => {});
    });
    expect(complete).toHaveLength(2);
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();

    if (order === 'after') {
      await act(async () => complete[1](active));
    }
    await act(async () => complete[0](inactive));
    expect(getMaintenanceStatus().inProgress).toBe(true);
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
    expect(screen.queryByRole('button', { name: '서비스 화면' })).toBeNull();

    if (order === 'before') {
      // 이전 요청의 정리가 새 요청을 지우지 않아야 합니다.
      void refreshMaintenanceStatus(true);
      await act(async () => {});
    }
    expect(complete).toHaveLength(2);
    if (order === 'before') {
      await act(async () => complete[1](active));
    }
    expect(screen.getByText('등록한 안내 문구')).toBeVisible();

    defaultAxios.defaults.adapter = jest.fn(async (config) => ({
      config,
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      data: { isSuccess: true, result: inactive },
    }));
    await focusAfterResumeCooldown();
    expect(screen.getByRole('button', { name: '서비스 화면' })).toBeVisible();
  }
);

it('blocks again after a maintenance error with an expired end time while fresh status is delayed', async () => {
  const expired = { ...active, endAt: '2026-11-25 18:00:00' };
  setMaintenanceStatus(expired);
  const complete = [];
  defaultAxios.defaults.adapter = jest.fn(
    (config) =>
      new Promise((resolve) => {
        complete.push((result) =>
          resolve({
            config,
            status: 200,
            statusText: 'OK',
            headers: new AxiosHeaders(),
            data: { isSuccess: true, result },
          })
        );
      })
  );
  await openPage();
  expect(screen.getByRole('button', { name: '서비스 화면' })).toBeVisible();
  expect(complete).toHaveLength(1);

  await act(async () => {
    await defaultAxios
      .get('/v1/example', {
        adapter: async (config) => {
          throw new AxiosError('maintenance', undefined, config, undefined, {
            config,
            status: 503,
            statusText: 'Unavailable',
            headers: new AxiosHeaders(),
            data: { code: 2135 },
          });
        },
      })
      .catch(() => {});
  });
  expect(getMaintenanceStatus().endAt).toBeNull();
  expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
  expect(screen.queryByRole('button', { name: '서비스 화면' })).toBeNull();
  expect(screen.queryByText(/서비스 이용 재개 예정/)).toBeNull();
  expect(complete).toHaveLength(2);
  const serviceAdapter = jest.fn();
  await expect(
    defaultAxios.get('/v1/example', { adapter: serviceAdapter })
  ).rejects.toMatchObject({ name: 'MaintenanceBlockedError' });
  expect(serviceAdapter).not.toHaveBeenCalled();

  await act(async () => complete[0](expired));
  expect(getMaintenanceStatus().endAt).toBeNull();
  expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();

  await act(async () => complete[1](active));
  expect(getMaintenanceStatus().endAt).toBe(active.endAt);
  expect(screen.getByText(/서비스 이용 재개 예정/)).toBeVisible();

  defaultAxios.defaults.adapter = jest.fn(async (config) => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    data: { isSuccess: true, result: inactive },
  }));
  await focusAfterResumeCooldown();
  expect(screen.getByRole('button', { name: '서비스 화면' })).toBeVisible();
});

describe('status request frequency', () => {
  const later = { ...active, endAt: '2026-11-25 23:00:00' };
  let visibility;

  beforeEach(() => {
    jest.setSystemTime(new Date('2026-11-25T21:00:00+09:00'));
    response = later;
    visibility = jest.spyOn(document, 'visibilityState', 'get');
    visibility.mockReturnValue('visible');
  });
  afterEach(() => {
    visibility.mockRestore();
  });

  function setVisibility(state) {
    visibility.mockReturnValue(state);
    fireEvent(document, new Event('visibilitychange'));
  }

  it('looks up status once when focus and tab return repeat within the cooldown', async () => {
    response = inactive;
    await openPage();
    const adapter = defaultAxios.defaults.adapter;
    expect(adapter).toHaveBeenCalledTimes(1);

    await act(async () => {
      setVisibility('hidden');
      setVisibility('visible');
      fireEvent.focus(window);
      jest.advanceTimersByTime(MAINTENANCE_STATUS_RESUME_COOLDOWN - 1000);
      fireEvent.focus(window);
      setVisibility('visible');
    });
    expect(adapter).toHaveBeenCalledTimes(1);

    response = later;
    await focusAfterResumeCooldown();
    await act(async () => setVisibility('visible'));
    expect(adapter).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
  });

  it('does not repeat the lookup when its own response starts maintenance', async () => {
    await openPage();
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
    expect(defaultAxios.defaults.adapter).toHaveBeenCalledTimes(1);
  });

  it('skips polling in a background tab and checks immediately on return', async () => {
    response = inactive;
    await openPage();
    const adapter = defaultAxios.defaults.adapter;
    await act(async () => setVisibility('hidden'));
    await act(async () => jest.advanceTimersByTime(120000));
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '서비스 화면' })).toBeVisible();

    response = later;
    await act(async () => setVisibility('visible'));
    expect(adapter).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
  });

  it('blocks a background tab from another tab result without a request', async () => {
    response = inactive;
    await openPage();
    const adapter = defaultAxios.defaults.adapter;
    await act(async () => setVisibility('hidden'));
    jest.setSystemTime(Date.now() + 5000);
    const now = Date.now();
    localStorage.setItem(
      MAINTENANCE_STATUS_STORAGE_KEY,
      JSON.stringify({ checkedAt: now, status: later, statusAt: now })
    );
    await act(async () => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: MAINTENANCE_STATUS_STORAGE_KEY })
      );
    });
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
    expect(screen.getByText('등록한 안내 문구')).toBeVisible();
    expect(adapter).toHaveBeenCalledTimes(1);

    // 복귀하더라도 공유된 조회가 쿨다운 안이면 다시 요청하지 않습니다.
    await act(async () => setVisibility('visible'));
    expect(adapter).toHaveBeenCalledTimes(1);
  });
  it('keeps the 503 block when an older expired result from another tab arrives late', async () => {
    response = inactive;
    await openPage();
    await act(async () => jest.advanceTimersByTime(2000));
    // 다른 탭의 조회는 503보다 먼저 시작됐습니다.
    const otherStartedAt = Date.now() - 1000;
    const complete = [];
    defaultAxios.defaults.adapter = jest.fn(
      (config) =>
        new Promise((resolve) => {
          complete.push((result) =>
            resolve({
              config,
              status: 200,
              statusText: 'OK',
              headers: new AxiosHeaders(),
              data: { isSuccess: true, result },
            })
          );
        })
    );

    await act(async () => {
      await defaultAxios
        .get('/v1/example', {
          adapter: async (config) => {
            throw new AxiosError('maintenance', undefined, config, undefined, {
              config,
              status: 503,
              statusText: 'Unavailable',
              headers: new AxiosHeaders(),
              data: { code: 2135 },
            });
          },
        })
        .catch(() => {});
    });
    expect(complete).toHaveLength(1);
    expect(getMaintenanceStatus().endAt).toBeNull();
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();

    const expired = { ...later, endAt: '2026-11-25 20:00:00' };
    localStorage.setItem(
      MAINTENANCE_STATUS_STORAGE_KEY,
      JSON.stringify({
        checkedAt: Date.now(),
        status: expired,
        statusAt: otherStartedAt,
      })
    );
    await act(async () => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: MAINTENANCE_STATUS_STORAGE_KEY })
      );
    });
    expect(getMaintenanceStatus().endAt).toBeNull();
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
    expect(screen.queryByRole('button', { name: '서비스 화면' })).toBeNull();

    const extended = { ...later, endAt: '2026-11-25 23:30:00' };
    await act(async () => complete[0](extended));
    expect(getMaintenanceStatus().endAt).toBe(extended.endAt);
    expect(screen.getByRole('main', { name: '서버 점검 안내' })).toBeVisible();
    expect(screen.getByText(/서비스 이용 재개 예정/)).toBeVisible();
  });
});
