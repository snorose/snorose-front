import { Link } from 'react-router-dom';

import { IconChevronRight, IconPointCircle } from '@snorose/icons';

import { Badge } from '@/shared/component';
import { ROLE, ROLE_NAME } from '@/shared/constant';

import styles from './MyInfo.module.css';

const DEMOTION_LABEL = new Map([
  ['RELEGATION', '일반강등'],
  ['BLACKLIST', '영구강등'],
]);

export default function MyInfo({ userInfo }) {
  const roleId = Number(userInfo?.userRoleId);
  const blacklistType = userInfo?.blacklistType?.trim().toUpperCase();
  const memberType =
    roleId === ROLE.blacklist
      ? DEMOTION_LABEL.get(blacklistType)
      : ROLE_NAME[roleId];

  return (
    <div className={styles.myInfo}>
      <div className={styles.name}>{userInfo?.nickname}</div>
      <div className={styles.studentIdMemberType}>
        <div className={styles.studentId}>
          {userInfo?.studentNumber.slice(0, 2)}학번
        </div>
        {memberType && (
          <>
            <span className={styles.middleDot} aria-hidden='true' />
            <div className={styles.memberType}>{memberType}</div>
          </>
        )}
        {
          <Badge
            userRoleId={userInfo?.userRoleId}
            className={styles.badge}
            width={24}
            height={24}
          />
        }
      </div>

      <Link to='view-point-list'>
        <div className={styles.pointWrapper}>
          <div className={styles.point}>
            <IconPointCircle width={32} height={32} color='var(--blue-4)' />
            <span>{userInfo?.balance.toLocaleString()}</span>
          </div>
          <div className={styles.pointList}>
            포인트 내역 보기
            <IconChevronRight color='var(--blue-4)' width={18} height={18} />
          </div>
        </div>
      </Link>
    </div>
  );
}
