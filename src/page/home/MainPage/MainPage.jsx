import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { QueryErrorResetBoundary } from '@tanstack/react-query';

import {
  Carousel,
  CarouselErrorFallback,
  CarouselSkeleton,
  Footer,
  Header,
  Slide,
} from '@/shared/component';
import { NEW_ROUTES } from '@/shared/constant';
import { useAuth } from '@/shared/hook';

import {
  GAClickTracker,
  GAImpressionTracker,
} from '@/feature/advertisement/component';
import {
  HomeBesookt,
  HomeBesooktErrorFallback,
  HomeBesooktSkeleton,
  HomeCard,
  HomeCardErrorFallback,
  HomeCardSkeleton,
  HomeCommunity,
  ListHeader,
  PopUp,
} from '@/feature/home/component';
import { useHomeBanners } from '@/feature/home/hook';
import { Search } from '@/feature/search/component';

import styles from './MainPage.module.css';

export default function MainPage() {
  const auth = useAuth();

  return (
    <div>
      <Header className={styles.header} />

      <div className={styles.search}>
        <Search placeholder='전체 게시판 내 검색' to='/board/all/search' />
      </div>

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            FallbackComponent={CarouselErrorFallback}
          >
            <Suspense fallback={<CarouselSkeleton />}>
              <HomeBanners />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            FallbackComponent={HomeCardErrorFallback}
          >
            <Suspense fallback={<HomeCardSkeleton />}>
              <HomeCard />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>

      <ListHeader to={NEW_ROUTES.boardHome} title='게시판' />
      <HomeCommunity />

      <ListHeader to={NEW_ROUTES.post.list('besookt')} title='베숙트' />
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            resetKeys={[auth.status, auth.userInfo?.userRoleId]}
            FallbackComponent={HomeBesooktErrorFallback}
          >
            <Suspense fallback={<HomeBesooktSkeleton />}>
              <HomeBesookt auth={auth} />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>

      <Footer />
      <PopUp />
    </div>
  );
}

function HomeBanners() {
  const { data: items } = useHomeBanners();

  return (
    <Carousel
      className={styles.banner}
      items={items}
      renderItem={({ bannerType, imageUrl, redirectUrl, ...props }) => {
        if (bannerType.toUpperCase() === 'AD') {
          return (
            <GAClickTracker
              data={{
                event: 'banner_click',
                bannerId: props.banner,
                bannerName: props.bannerName,
                placement: props.placement,
                position: props.displayOrder,
              }}
            >
              <GAImpressionTracker
                impressionTime={3000}
                data={{
                  event: 'banner_impression',
                  bannerId: props.banner,
                  bannerName: props.bannerName,
                  placement: props.placement,
                  position: props.displayOrder,
                }}
              >
                <Slide src={imageUrl} redirectUrl={redirectUrl} alt='banner' />
              </GAImpressionTracker>
            </GAClickTracker>
          );
        }

        return <Slide src={imageUrl} redirectUrl={redirectUrl} alt='banner' />;
      }}
    />
  );
}
