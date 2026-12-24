import { Link } from 'react-router-dom';

import { ROUTE } from '@/shared/constant';

import { useLogout } from '@/feature/auth/hooks';

import PolicyMenu from '../PolicyMenu/PolicyMenu';
import styles from './PolicyTab.module.css';
const PolicyTab = () => {
  const { mutate: logout } = useLogout();

  return (
    <>
      <PolicyMenu
        items={[
          { label: '자주 묻는 질문 (FAQ)', link: '/support/faq' },
          { label: '개인정보 및 설정 관리', link: ROUTE.mypagePrivacySettings },
        ]}
      />

      <div className={styles.buttonWrapper}>
        <button type='button' onClick={logout}>
          <div className={styles.logoutButton}>로그아웃</div>
        </button>
        <Link to='delete-account'>
          <div className={styles.deleteAccountButton}>회원탈퇴</div>
        </Link>
      </div>
    </>
  );
};

export default PolicyTab;
