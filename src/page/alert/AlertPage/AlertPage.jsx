import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useNavigate } from 'react-router-dom';

import {
  IconGear,
  IconMultiBellPink,
  IllustrationBellEmpty,
} from '@snorose/icons';
import {
  QueryErrorResetBoundary,
  useIsFetching,
  useQueryClient,
} from '@tanstack/react-query';

import {
  AppBar,
  CategoryTab,
  FetchLoading,
  NewButton,
  ServerErrorFallback,
} from '@/shared/component';
import { QUERY_KEY } from '@/shared/constant';
import useCategorySearchParam from '@/shared/hook/use-category-search-param.hook';

import {
  GAClickTracker,
  GAImpressionTracker,
} from '@/feature/advertisement/component';
import { NotificationItem } from '@/feature/alert/component';
import { CATEGORY } from '@/feature/alert/constant';
import {
  useNotification,
  useReadNotifications,
} from '@/feature/alert/hook/notification';
import { openNotificationUrl } from '@/feature/alert/lib/openNotificationUrl';

import style from './AlertPage.module.css';

export default function AlertPage() {
  const navigate = useNavigate();

  const { currentCategory, setCategory } = useCategorySearchParam('ALL');

  return (
    <div className={style.container}>
      <AppBar title='알림'>
        <IconGear
          className={style.settingIcon}
          color='var(--blue-4)'
          width='24'
          height='24'
          onClick={() => navigate('/alert/setting')}
        />
      </AppBar>

      <div className={style.top}>
        <div className={style.notificationBar}>
          <IconMultiBellPink width={13} height={16} />
          <p>모든 알림은 14일 후 자동으로 삭제돼요!</p>
        </div>
      </div>

      <CategoryTab
        label='알림 카테고리'
        currentCategory={currentCategory}
        onValueChange={(category) => setCategory(category)}
      >
        {Object.entries(CATEGORY).map(([key, value]) => (
          <CategoryTab.Item key={key} category={key}>
            {value}
          </CategoryTab.Item>
        ))}
      </CategoryTab>

      <AllReadButton activeCategory={currentCategory} />

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            FallbackComponent={({ resetErrorBoundary }) => (
              <ServerErrorFallback reset={resetErrorBoundary} />
            )}
          >
            <Suspense fallback={<FetchLoading />}>
              <NotificationList category={currentCategory} />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}

function AllReadButton({ activeCategory }) {
  const queryClient = useQueryClient();
  const { markAllNotificationsAsRead } = useReadNotifications();

  const isFetching =
    useIsFetching({
      queryKey: QUERY_KEY.notifications(activeCategory),
      exact: true,
    }) > 0;

  const data = queryClient.getQueryData(
    QUERY_KEY.notifications(activeCategory)
  );

  const noData = data?.length === 0;
  const allRead = data?.every((item) => item.isRead);

  const disabled = isFetching || noData || allRead;

  return (
    <div className={style.readAllButton}>
      <NewButton
        variant='outlined'
        size='small'
        onClick={() => markAllNotificationsAsRead.mutate(activeCategory)}
        disabled={disabled}
      >
        모두읽기
      </NewButton>
    </div>
  );
}

function NotificationList({ category }) {
  const navigate = useNavigate();
  const { data: notifications } = useNotification(category);
  const { markNotificationAsRead } = useReadNotifications();

  const read = async (item) => {
    await markNotificationAsRead.mutateAsync(item);
    openNotificationUrl(item.url, item.isExternal, navigate);
  };

  if (notifications.length === 0) {
    return (
      <div className={style.noAlertContainer}>
        <IllustrationBellEmpty
          className={style.noAlertIllustration}
          role='img'
          aria-label='새로운 알림이 없어요'
        />
        <div className={style.noAlertText}>새로운 알림이 없어요</div>
      </div>
    );
  }

  return (
    <div className={style.notificationList}>
      {notifications.map((item) => {
        if (item.isAd) {
          return (
            <GAClickTracker
              key={item.id}
              data={{
                event: 'notification_click',
                notificationId: item.id,
                adId: item.adId,
                campaignId: item.campaignId,
                landingType: item.isExternal ? 'external_url' : 'internal_page',
              }}
            >
              <GAImpressionTracker
                impressionTime={1000}
                data={{
                  event: 'notification_impression',
                  notificationId: item.id,
                  adId: item.adId,
                  campaignId: item.campaignId,
                }}
              >
                <NotificationItem
                  {...item}
                  category={item.categoryLabel}
                  onClick={() => read(item)}
                />
              </GAImpressionTracker>
            </GAClickTracker>
          );
        }

        return (
          <NotificationItem
            key={item.id}
            {...item}
            category={item.categoryLabel}
            onClick={() => read(item)}
          />
        );
      })}
    </div>
  );
}
