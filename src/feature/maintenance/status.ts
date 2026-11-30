import { defaultAxios } from '@/axios';

import {
  getMaintenanceStatusVersion,
  MaintenanceStatus,
  setMaintenanceStatus,
} from './config';

const pending = new Map<
  string | null,
  { version: number; request: Promise<void> }
>();
let lastVersion: number | undefined;
let lastToken: string | null | undefined;
let lastChecked = 0;

export function refreshMaintenanceStatus(force = false): Promise<void> {
  const token = localStorage.getItem('accessToken');
  const version = getMaintenanceStatusVersion();
  const current = pending.get(token);
  if (current?.version === version) return current.request;
  if (
    !force &&
    version === lastVersion &&
    token === lastToken &&
    Date.now() - lastChecked < 30000
  ) {
    return Promise.resolve();
  }
  lastVersion = version;
  lastToken = token;
  lastChecked = Date.now();
  // 공개 상태 조회 실패가 토큰 재발급이나 로그인 상태에 영향을 주지 않도록 합니다.
  const request = defaultAxios
    .get('/v1/server-maintenance/status')
    .then(({ data }) => {
      // 조회 중 새 점검 상태를 감지했다면 이전 응답은 적용하지 않습니다.
      if (
        getMaintenanceStatusVersion() !== version ||
        localStorage.getItem('accessToken') !== token
      )
        return;
      if (!data.isSuccess || typeof data.result?.inProgress !== 'boolean') {
        throw new Error('Invalid maintenance status response');
      }
      const result: MaintenanceStatus = data.result;
      setMaintenanceStatus(result);
      if (lastVersion === version) {
        lastVersion = getMaintenanceStatusVersion();
      }
    })
    // 통신 실패만으로 점검을 시작하거나 종료하지 않습니다.
    .catch(() => {})
    .finally(() => {
      if (pending.get(token)?.request === request) pending.delete(token);
    });
  pending.set(token, { version, request });
  return request;
}
