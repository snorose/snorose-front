import { useAuth } from '@/shared/hook';

import {
  AccountTab,
  ActivityTab,
  CircleProfile,
  MyInfo,
  PolicyTab,
  TopOverlay,
} from '@/feature/my/component';
import { useTabView } from '@/feature/my/hook';
import type { MyPageUserInfo } from '@/feature/my/types';

import styles from './MyPage.module.css';

const TABS = [
  { id: 'account', name: '계정 정보' },
  { id: 'activity', name: '내 활동' },
  { id: 'policy', name: '이용 안내' },
] as const;

export default function MyPage() {
  const { userInfo, status } = useAuth();
  const { TabView, changeTabView, currentTabViewId } = useTabView(
    TABS,
    'account'
  );

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (status === 'unauthenticated') {
    return null;
  }

  const myPageUserInfo: MyPageUserInfo = userInfo;

  return (
    <section className={styles.myPage}>
      <TopOverlay />
      <CircleProfile userInfo={myPageUserInfo} />

      <div className={styles.myPageLower}>
        <MyInfo userInfo={myPageUserInfo} />
        <div className={styles.tabMenu}>
          {TABS.map(({ id, name }) => (
            <div
              key={id}
              className={`${styles.tab} ${currentTabViewId === id && styles.active}`}
              onClick={() => changeTabView(id)}
            >
              {name}
            </div>
          ))}
        </div>

        <TabView>
          <TabView.View view='account'>
            <AccountTab userInfo={myPageUserInfo} />
          </TabView.View>
          <TabView.View view='activity'>
            <ActivityTab userInfo={myPageUserInfo} />
          </TabView.View>
          <TabView.View view='policy'>
            <PolicyTab />
          </TabView.View>
        </TabView>
      </div>
    </section>
  );
}
