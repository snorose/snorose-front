import { useState } from 'react';
import { Link } from 'react-router-dom';

import { IconMultiInfoCircle } from '@snorose/icons';

import { BackAppBar, Chip, Switch } from '@/shared/component';
import { ROUTE } from '@/shared/constant';

import styles from './OptionalConsentPage.module.css';

const CONSENT_TITLE = '서비스 이용 분석을 위한 개인정보 수집 및 이용';

export default function OptionalConsentPage() {
  const [isEnabled, setIsEnabled] = useState(false);

  return (
    <section>
      <BackAppBar
        title='선택 동의 관리'
        notFixed
        backNavTo={ROUTE.mypagePrivacySettings}
      />

      <div className={styles.content}>
        <div className={styles.card}>
          <div className={styles.heading}>
            <h2 className={styles.title}>{CONSENT_TITLE}</h2>
            <div className={styles.badge}>
              <Chip name='선택' variant='grey' />
            </div>
          </div>
          <div className={styles.switch}>
            <Switch
              label={CONSENT_TITLE}
              isEnabled={isEnabled}
              onToggle={() => setIsEnabled((enabled) => !enabled)}
            />
          </div>
          <Link to={ROUTE.mypagePraivacyPoicy} className={styles.details}>
            자세히 보기
          </Link>
        </div>

        <div className={styles.notice}>
          <span className={styles.noticeIcon} aria-hidden='true'>
            <IconMultiInfoCircle width={16} height={16} />
          </span>
          <p>
            선택 항목에 동의한 경우에만 서비스 이용 분석이 진행됩니다. 미동의 시
            기본 서비스 이용에는 제한이 없습니다.
          </p>
        </div>
      </div>
    </section>
  );
}
