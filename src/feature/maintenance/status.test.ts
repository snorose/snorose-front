import { AxiosError, AxiosHeaders } from 'axios';

import { defaultAxios, refreshClient } from '@/axios';

import {
  isMaintenanceBlockedError,
  setMaintenanceRoleVerifier,
} from './access';
import { getMaintenanceStatus, setMaintenanceStatus } from './config';
import { refreshMaintenanceStatus } from './status';

const inactive = {
  inProgress: false,
  title: null,
  noticeMessage: null,
  endAt: null,
  imageUrl: null,
};
const active = {
  inProgress: true,
  title: '정기 점검',
  noticeMessage: '잠시 기다려 주세요.',
  endAt: '2026-11-22 19:00:00',
  imageUrl: 'https://example.com/notice.png',
};
const originalRefreshAdapter = refreshClient.defaults.adapter;
const originalPublicAdapter = defaultAxios.defaults.adapter;

beforeEach(() => {
  localStorage.clear();
  setMaintenanceStatus(inactive);
  setMaintenanceRoleVerifier(jest.fn().mockResolvedValue(2));
});
afterEach(() => {
  refreshClient.defaults.adapter = originalRefreshAdapter;
  defaultAxios.defaults.adapter = originalPublicAdapter;
});

it('checks maintenance and its end without authentication', async () => {
  setMaintenanceStatus(active);
  const adapter = jest.fn(async (config) => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    data: { isSuccess: true, result: inactive },
  }));
  defaultAxios.defaults.adapter = adapter;
  await refreshMaintenanceStatus(true);
  expect(adapter).toHaveBeenCalledTimes(1);
  expect(adapter.mock.calls[0][0].headers.get('Authorization')).toBeUndefined();
  expect(getMaintenanceStatus().inProgress).toBe(false);
});

it('fetches public status while logged in and restores service on the next inactive response', async () => {
  localStorage.setItem('accessToken', 'status-session');
  setMaintenanceStatus(active);
  const adapter = jest.fn(async (config) => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    data: { isSuccess: true, result: active },
  }));
  defaultAxios.defaults.adapter = adapter;
  await refreshMaintenanceStatus(true);
  expect(adapter.mock.calls[0][0].url).toBe('/v1/server-maintenance/status');
  expect(adapter.mock.calls[0][0].headers.get('Authorization')).toBeUndefined();
  expect(getMaintenanceStatus()).toEqual(active);
  adapter.mockImplementation(async (config) => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    data: { isSuccess: true, result: inactive },
  }));
  await refreshMaintenanceStatus(true);
  expect(getMaintenanceStatus().inProgress).toBe(false);
});

it('deduplicates concurrent lookups and retains status on failure', async () => {
  localStorage.setItem('accessToken', 'failure-session');
  setMaintenanceStatus(active);
  const adapter = jest.fn().mockRejectedValue(new Error('offline'));
  defaultAxios.defaults.adapter = adapter;
  await Promise.all([
    refreshMaintenanceStatus(true),
    refreshMaintenanceStatus(true),
  ]);
  expect(adapter).toHaveBeenCalledTimes(1);
  expect(getMaintenanceStatus()).toEqual(active);
});

it.each(['unauthorized', 'network'])(
  'preserves login tokens and maintenance status without refreshing on a %s failure',
  async (failure) => {
    localStorage.setItem('accessToken', 'existing-access-token');
    localStorage.setItem('refreshToken', 'existing-refresh-token');
    setMaintenanceStatus(active);
    const refreshAdapter = jest.fn().mockRejectedValue(new Error('offline'));
    refreshClient.defaults.adapter = refreshAdapter;
    const adapter = jest.fn(async (config) => {
      throw new AxiosError(
        failure,
        undefined,
        config,
        undefined,
        failure === 'unauthorized'
          ? {
              config,
              status: 401,
              statusText: 'Unauthorized',
              headers: new AxiosHeaders(),
              data: {},
            }
          : undefined
      );
    });
    defaultAxios.defaults.adapter = adapter;

    await refreshMaintenanceStatus(true);

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(refreshAdapter).not.toHaveBeenCalled();
    expect(localStorage.getItem('accessToken')).toBe('existing-access-token');
    expect(localStorage.getItem('refreshToken')).toBe('existing-refresh-token');
    expect(getMaintenanceStatus()).toEqual(active);
  }
);

it('ignores a response from a logged-out session', async () => {
  localStorage.setItem('accessToken', 'old-session');
  let resolveResponse;
  let markStarted;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  defaultAxios.defaults.adapter = (config) =>
    new Promise((resolve) => {
      markStarted();
      resolveResponse = () =>
        resolve({
          config,
          status: 200,
          statusText: 'OK',
          headers: new AxiosHeaders(),
          data: { isSuccess: true, result: active },
        });
    });
  const request = refreshMaintenanceStatus(true);
  await started;
  localStorage.removeItem('accessToken');
  resolveResponse();
  await request;
  expect(getMaintenanceStatus().inProgress).toBe(false);
});

it('activates maintenance for server error 503 / 2135 and preserves the recognizable error', async () => {
  const error = await defaultAxios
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
    .catch((failure) => failure);
  expect(isMaintenanceBlockedError(error)).toBe(true);
  expect(getMaintenanceStatus().inProgress).toBe(true);
});

describe('cooldown and sharing between tabs', () => {
  const STORAGE_KEY = 'maintenanceStatusCache';

  // 탭마다 모듈 상태가 분리되도록 새 모듈 인스턴스를 불러옵니다.
  function openTab(result: unknown = active) {
    let tab;
    jest.isolateModules(() => {
      tab = {
        axios: require('@/axios'),
        config: require('./config'),
        status: require('./status'),
      };
    });
    const adapter = jest.fn(async (config) => ({
      config,
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      data: { isSuccess: true, result },
    }));
    tab.axios.defaultAxios.defaults.adapter = adapter;
    return { ...tab, adapter };
  }

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-11-22T15:00:00+09:00'));
  });
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('limits focus lookups to the resume cooldown while 503 refreshes stay immediate', async () => {
    const tab = openTab(inactive);
    await tab.status.refreshMaintenanceStatus('interval');
    await tab.status.refreshMaintenanceStatus('resume');
    jest.advanceTimersByTime(tab.status.MAINTENANCE_STATUS_RESUME_COOLDOWN - 1);
    await tab.status.refreshMaintenanceStatus('resume');
    expect(tab.adapter).toHaveBeenCalledTimes(1);

    await tab.status.refreshMaintenanceStatus('force');
    expect(tab.adapter).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(tab.status.MAINTENANCE_STATUS_RESUME_COOLDOWN);
    await tab.status.refreshMaintenanceStatus('resume');
    await tab.status.refreshMaintenanceStatus('interval');
    expect(tab.adapter).toHaveBeenCalledTimes(3);
  });

  it('reuses another tab result instead of requesting again', async () => {
    const first = openTab(active);
    await first.status.refreshMaintenanceStatus('interval');
    const second = openTab(inactive);
    await second.status.refreshMaintenanceStatus('interval');
    await second.status.refreshMaintenanceStatus('resume');
    expect(second.adapter).not.toHaveBeenCalled();
    expect(second.config.getMaintenanceStatus().inProgress).toBe(true);

    jest.advanceTimersByTime(
      second.status.MAINTENANCE_STATUS_INTERVAL_COOLDOWN
    );
    await second.status.refreshMaintenanceStatus('interval');
    expect(second.adapter).toHaveBeenCalledTimes(1);
  });

  it('shares the cooldown of a failed lookup so other tabs do not retry at once', async () => {
    const second = openTab(inactive);
    await second.status.refreshMaintenanceStatus('interval');
    expect(second.adapter).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(
      second.status.MAINTENANCE_STATUS_INTERVAL_COOLDOWN
    );

    const first = openTab();
    first.adapter.mockRejectedValue(new Error('429'));
    await first.status.refreshMaintenanceStatus('force');
    expect(first.adapter).toHaveBeenCalledTimes(1);
    await second.status.refreshMaintenanceStatus('interval');
    await second.status.refreshMaintenanceStatus('resume');
    expect(second.adapter).toHaveBeenCalledTimes(1);

    // 마지막 성공 응답이 공유되어 새 탭도 요청 없이 같은 상태를 씁니다.
    const third = openTab(active);
    await third.status.refreshMaintenanceStatus('interval');
    expect(third.adapter).not.toHaveBeenCalled();
    expect(third.config.getMaintenanceStatus().inProgress).toBe(false);
  });

  it('applies maintenance started in another tab on a storage sync without a request', async () => {
    const background = openTab(inactive);
    await background.status.refreshMaintenanceStatus('interval');
    jest.advanceTimersByTime(1000);
    const foreground = openTab(active);
    await foreground.status.refreshMaintenanceStatus('force');
    await background.status.refreshMaintenanceStatus('storage');
    expect(background.adapter).toHaveBeenCalledTimes(1);
    expect(background.config.getMaintenanceStatus().inProgress).toBe(true);
    expect(background.config.getMaintenanceStatus().noticeMessage).toBe(
      active.noticeMessage
    );
  });

  it('keeps a local maintenance error over an older inactive result from another tab', async () => {
    const tab = openTab(inactive);
    const statusAt = Date.now();
    jest.advanceTimersByTime(1000);
    tab.config.setMaintenanceStatus(active);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ checkedAt: statusAt, status: inactive, statusAt })
    );
    await tab.status.refreshMaintenanceStatus('storage');
    expect(tab.config.getMaintenanceStatus().inProgress).toBe(true);

    jest.advanceTimersByTime(1000);
    const newer = Date.now();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ checkedAt: newer, status: inactive, statusAt: newer })
    );
    await tab.status.refreshMaintenanceStatus('storage');
    expect(tab.config.getMaintenanceStatus().inProgress).toBe(false);
  });

  it('ignores shared values from the future or with an invalid shape', async () => {
    const future = Date.now() + 60 * 60 * 1000;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ checkedAt: future, status: inactive, statusAt: future })
    );
    const first = openTab(active);
    await first.status.refreshMaintenanceStatus('interval');
    expect(first.adapter).toHaveBeenCalledTimes(1);
    expect(first.config.getMaintenanceStatus().inProgress).toBe(true);

    localStorage.setItem(STORAGE_KEY, '{broken');
    const second = openTab(active);
    await second.status.refreshMaintenanceStatus('interval');
    expect(second.adapter).toHaveBeenCalledTimes(1);
  });

  it('falls back to per-tab cooldown when storage is unavailable', async () => {
    const getItem = Storage.prototype.getItem;
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(function (
      this: Storage,
      key: string
    ) {
      if (key === STORAGE_KEY) throw new Error('denied');
      return getItem.call(this, key);
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    const tab = openTab(active);
    await tab.status.refreshMaintenanceStatus('interval');
    await tab.status.refreshMaintenanceStatus('resume');
    expect(tab.adapter).toHaveBeenCalledTimes(1);
    expect(tab.config.getMaintenanceStatus().inProgress).toBe(true);
  });

  it('still looks up again when the login token changes', async () => {
    const tab = openTab(inactive);
    await tab.status.refreshMaintenanceStatus('interval');
    localStorage.setItem('accessToken', 'new-session');
    await tab.status.refreshMaintenanceStatus('interval');
    expect(tab.adapter).toHaveBeenCalledTimes(2);
  });
});
