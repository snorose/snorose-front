import { Link } from 'react-router-dom';

import type { MyPageUserInfo } from '@/feature/my/types';

import styles from './AccountTab.module.css';

const USER_INFO_ITEMS = [
  { key: 'loginId', label: '아이디' },
  { key: 'userName', label: '이름' },
  { key: 'email', label: '이메일' },
  { key: 'studentNumber', label: '학번' },
  { key: 'major', label: '전공' },
  { key: 'birthday', label: '생년월일' },
] as const;

type AccountTabProps = {
  userInfo: Pick<
    MyPageUserInfo,
    'loginId' | 'userName' | 'email' | 'studentNumber' | 'major' | 'birthday'
  >;
};

const AccountTab = ({ userInfo }: AccountTabProps) => {
  const { birthday } = userInfo;
  const userInfoValue = {
    ...userInfo,
    birthday: birthday
      ? `${birthday.slice(0, 4)}.${birthday.slice(5, 7)}.${birthday.slice(8, 10)}`
      : birthday,
  };

  return (
    <div>
      <div className={styles.infoWrapper}>
        {USER_INFO_ITEMS.map(({ key, label }) => (
          <div className={styles.info} key={key}>
            <div className={styles.label}>{label}</div>
            <div className={styles.value}>{userInfoValue[key]}</div>
          </div>
        ))}
      </div>
      <div className={styles.buttonWrapper}>
        <Link to='edit-info'>
          <div className={styles.editButton}>프로필 수정</div>
        </Link>
        <Link to='password'>
          <div className={styles.passwordButton}>비밀번호 변경</div>
        </Link>
      </div>
    </div>
  );
};

export default AccountTab;
