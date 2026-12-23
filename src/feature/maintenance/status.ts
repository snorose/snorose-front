import { defaultAxios } from '@/axios';

import {
  getMaintenanceStatusVersion,
  MaintenanceStatus,
  setMaintenanceStatus,
  subscribeMaintenanceStatus,
} from './config';

// interval: 주기 확인, resume: 포커스·탭 복귀, storage: 다른 탭이 공유한 결과만 반영(요청 없음),
// force: 점검 오류 수신 등 쿨다운 없이 즉시 확인
export type MaintenanceStatusTrigger =
  | 'interval'
  | 'resume'
  | 'storage'
  | 'force';

export const MAINTENANCE_STATUS_INTERVAL_COOLDOWN = 30000;
export const MAINTENANCE_STATUS_RESUME_COOLDOWN = 10000;
export const MAINTENANCE_STATUS_STORAGE_KEY = 'maintenanceStatusCache';

// 탭끼리 공유하는 마지막 조회 시각과 마지막 성공 응답입니다.
type SharedStatus = {
  checkedAt: number;
  status?: MaintenanceStatus;
  statusAt?: number;
};

const pending = new Map<
  string | null,
  { version: number; request: Promise<void> }
>();
let lastVersion: number | undefined;
let lastToken: string | null | undefined;
let lastChecked = 0;
let appliedStatusAt = 0;
let externalChangeAt = 0;
let applying = false;

// 조회 결과가 아닌 상태 변경(점검 오류 수신 등) 시각을 기록합니다.
subscribeMaintenanceStatus(() => {
  if (!applying) externalChangeAt = Date.now();
});

export function refreshMaintenanceStatus(
  trigger: MaintenanceStatusTrigger | boolean = 'interval'
): Promise<void> {
  const mode =
    trigger === true ? 'force' : trigger === false ? 'interval' : trigger;
  // 조회 결과를 반영하며 발생한 변경 알림은 점검 오류가 아니므로 다시 조회하지 않습니다.
  if (applying) return Promise.resolve();
  const shared = readSharedStatus();
  applySharedStatus(shared);
  if (mode === 'storage') return Promise.resolve();

  const token = localStorage.getItem('accessToken');
  const version = getMaintenanceStatusVersion();
  const current = pending.get(token);
  if (current?.version === version) return current.request;
  const cooldown =
    mode === 'resume'
      ? MAINTENANCE_STATUS_RESUME_COOLDOWN
      : MAINTENANCE_STATUS_INTERVAL_COOLDOWN;
  if (
    mode !== 'force' &&
    version === lastVersion &&
    token === lastToken &&
    Date.now() - Math.max(lastChecked, shared?.checkedAt ?? 0) < cooldown
  ) {
    return Promise.resolve();
  }
  const startedAt = Date.now();
  lastVersion = version;
  lastToken = token;
  lastChecked = startedAt;
  // 실패하더라도 다른 탭이 같은 쿨다운을 지키도록 조회 시각을 먼저 공유합니다.
  writeSharedStatus({ ...shared, checkedAt: startedAt });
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
      applyStatus(result, startedAt);
      const latest = readSharedStatus();
      if (!latest?.statusAt || latest.statusAt <= startedAt) {
        writeSharedStatus({
          checkedAt: Math.max(latest?.checkedAt ?? 0, startedAt),
          status: normalizeStatus(result),
          statusAt: startedAt,
        });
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

function applyStatus(status: MaintenanceStatus, statusAt: number) {
  const version = getMaintenanceStatusVersion();
  const synced = lastVersion === undefined || lastVersion === version;
  applying = true;
  try {
    setMaintenanceStatus(status);
  } finally {
    applying = false;
  }
  appliedStatusAt = statusAt;
  if (synced) {
    if (lastVersion === undefined)
      lastToken = localStorage.getItem('accessToken');
    lastVersion = getMaintenanceStatusVersion();
  }
}

// 다른 탭의 더 새로운 응답을 요청 없이 반영합니다. 이 탭이 점검 오류(503 등)로
// 상태를 바꾼 시점 이전·동시에 시작된 조회는 점검 여부와 관계없이 무시합니다.
// 이전 응답이 최신 차단 상태(endAt: null)를 덮거나 진행 중인 강제 조회를 무효화하지 않게 합니다.
function applySharedStatus(shared: SharedStatus | undefined) {
  if (!shared?.status || !shared.statusAt) return;
  if (shared.statusAt <= appliedStatusAt) return;
  if (shared.statusAt <= externalChangeAt) return;
  applyStatus(shared.status, shared.statusAt);
}

function readSharedStatus(): SharedStatus | undefined {
  try {
    const raw = localStorage.getItem(MAINTENANCE_STATUS_STORAGE_KEY);
    if (!raw) return undefined;
    const value = JSON.parse(raw);
    const now = Date.now();
    // 미래 시각은 쿨다운을 무한히 늘릴 수 있으므로 신뢰하지 않습니다.
    if (!isPastTime(value?.checkedAt, now)) return undefined;
    const shared: SharedStatus = { checkedAt: value.checkedAt };
    const status = normalizeStatus(value.status);
    if (status && isPastTime(value.statusAt, now)) {
      shared.status = status;
      shared.statusAt = value.statusAt;
    }
    return shared;
  } catch {
    // 저장소를 쓸 수 없으면 탭별 상태만으로 동작합니다.
    return undefined;
  }
}

function writeSharedStatus(shared: SharedStatus) {
  try {
    localStorage.setItem(
      MAINTENANCE_STATUS_STORAGE_KEY,
      JSON.stringify(shared)
    );
  } catch {
    // 저장소를 쓸 수 없으면 탭별 쿨다운만 적용합니다.
  }
}

function isPastTime(value: unknown, now: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value <= now;
}

function normalizeStatus(value: unknown): MaintenanceStatus | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const status = value as Record<string, unknown>;
  if (typeof status.inProgress !== 'boolean') return undefined;
  const text = (field: unknown) => (typeof field === 'string' ? field : null);
  return {
    inProgress: status.inProgress,
    startAt: text(status.startAt),
    endAt: text(status.endAt),
    noticeMessage: text(status.noticeMessage),
    imageUrl: text(status.imageUrl),
    title: text(status.title),
  };
}
