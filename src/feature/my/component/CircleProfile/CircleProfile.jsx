import { IllustrationDefaultProfile } from '@snorose/icons';

import santaProfile from './assets/il-profile-santa.svg';
import styles from './CircleProfile.module.css';
export default function CircleProfile({ userInfo }) {
  return (
    <div className={styles.profileImage}>
      {/*
      <IllustrationDefaultProfile
        role='img'
        aria-label={`${userInfo?.userName} 프로필`}
      /> */}
      <img
        src={santaProfile}
        alt={userInfo?.userName ? `${userInfo.userName} 프로필` : '기본 프로필'}
        className={styles.santaProfileImage}
      />
    </div>
  );
}
