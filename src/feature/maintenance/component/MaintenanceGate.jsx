import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';

import { getMyPageUserInfo } from '@/apis/userInfo';

import { MaintenancePage } from '@/page/maintenance';

import {
  getMaintenanceAccess,
  refreshMaintenanceAccess,
  setMaintenanceRoleVerifier,
  subscribeMaintenanceAccess,
} from '../access';
import { isMaintenanceTime, subscribeMaintenanceStatus } from '../config';
import { refreshMaintenanceStatus } from '../status';

export default function MaintenanceGate({ children }) {
  const admitted = useRef(false);
  const status = useSyncExternalStore(
    subscribeMaintenanceAccess,
    getMaintenanceAccess
  );
  const current = isMaintenanceTime()
    ? status === 'inactive'
      ? 'checking'
      : status
    : 'inactive';
  const blocked = current === 'checking' || current === 'blocked';
  if (!blocked) admitted.current = true;

  useEffect(() => {
    const check = () => {
      // 백그라운드 탭은 상태 API를 주기 조회하지 않고, 복귀하거나 다른 탭이 공유할 때 반영합니다.
      if (document.visibilityState !== 'hidden') {
        void refreshMaintenanceStatus('interval');
      }
      void refreshMaintenanceAccess();
    };
    const onFocus = () => {
      // 포커스와 탭 복귀가 연달아 발생해도 복귀 쿨다운 안에서는 한 번만 조회합니다.
      void refreshMaintenanceStatus('resume');
      void refreshMaintenanceAccess(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') onFocus();
    };
    const onStorage = () => {
      // 다른 탭의 조회 결과를 요청 없이 반영한 뒤 토큰 변경 등 기존 확인을 이어갑니다.
      void refreshMaintenanceStatus('storage');
      check();
    };
    check();
    const unsubscribeStatus = subscribeMaintenanceStatus((next, previous) => {
      // 일반 요청에서 점검 오류를 받으면 안내 내용을 바로 가져옵니다.
      if (
        next.inProgress &&
        (!previous.inProgress ||
          (previous.endAt != null && next.endAt === null))
      ) {
        void refreshMaintenanceStatus('force');
      }
    });
    const interval = window.setInterval(check, 1000);
    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      unsubscribeStatus();
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useLayoutEffect(() => {
    // 포털은 부모 DOM의 hidden 속성을 상속하지 않습니다.
    const portals = ['modal', 'toast'].map((id) => document.getElementById(id));
    const previous = portals.map((portal) => ({
      hidden: portal?.hidden,
      display: portal?.style.display,
    }));
    portals.forEach((portal) => {
      if (portal && blocked) {
        portal.hidden = true;
        portal.style.display = 'none';
      }
    });
    return () => {
      portals.forEach((portal, index) => {
        if (!portal) return;
        portal.hidden = previous[index].hidden;
        portal.style.display = previous[index].display;
      });
    };
  }, [blocked]);

  // 재검증 중에는 기존 리자 화면을 잠시 숨겨 상태를 유지합니다.
  const showApp = !blocked || (current === 'checking' && admitted.current);
  return (
    <>
      {blocked && <MaintenancePage />}
      {showApp && (
        <div style={{ height: '100%' }} hidden={blocked}>
          {children}
        </div>
      )}
    </>
  );
}

// Axios는 점검 정책만 검사하고, 권한 조회는 기존 API 함수를 재사용합니다.
setMaintenanceRoleVerifier(async () => {
  const userInfo = await getMyPageUserInfo();
  return userInfo?.userRoleId;
});
