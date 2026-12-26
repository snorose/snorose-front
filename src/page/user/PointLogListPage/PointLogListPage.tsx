import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { IconMultiPointCircle } from '@snorose/icons';
import { QueryErrorResetBoundary } from '@tanstack/react-query';

import { BackAppBar, FetchLoading } from '@/shared/component';
import { useAuth } from '@/shared/hook';

import {
  PointLogList,
  PointLogListErrorFallback,
} from '@/feature/my/component';

import styles from './PointLogListPage.module.css';

export default function PointLogListPage() {
  const { userInfo } = useAuth();
  const balance = userInfo.balance;

  return (
    <section className={styles.container}>
      <BackAppBar title='' />

      <div className={styles.contentWrapper}>
        <div className={styles.topContainer}>
          <h1 className={styles.title}>보유 포인트</h1>
          <div className={styles.totalPointWrapper}>
            <IconMultiPointCircle
              width={23}
              height={23}
              role='img'
              aria-label='총 포인트'
              focusable='false'
            />
            <span className={styles.totalPoints}>
              {typeof balance === 'number' ? balance.toLocaleString() : null}
            </span>
          </div>
        </div>
        <QueryErrorResetBoundary>
          {({ reset }) => (
            <ErrorBoundary
              onReset={reset}
              FallbackComponent={PointLogListErrorFallback}
            >
              <Suspense fallback={<FetchLoading>불러오는 중</FetchLoading>}>
                <PointLogList />
              </Suspense>
            </ErrorBoundary>
          )}
        </QueryErrorResetBoundary>
      </div>
    </section>
  );
}
