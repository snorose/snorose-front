import type { MyPageUserInfo } from '@/feature/my/types';

import santaProfile from './assets/il-profile-santa.svg';
import styles from './CircleProfile.module.css';

type CircleProfileProps = {
  userInfo: Pick<MyPageUserInfo, 'userName'>;
};

export default function CircleProfile({ userInfo }: CircleProfileProps) {
  return (
    <div className={styles.profileImage}>
      <img
        src={santaProfile}
        alt={userInfo?.userName ? `${userInfo.userName} 프로필` : '기본 프로필'}
        className={styles.santaProfileImage}
      />
    </div>
  );
}
