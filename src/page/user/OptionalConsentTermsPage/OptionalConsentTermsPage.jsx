import { useNavigate } from 'react-router-dom';

import { CloseAppBar } from '@/shared/component';
import { ROUTE } from '@/shared/constant';

import {
  ANALYTICS_CONSENT_TITLE,
  AnalyticsConsentTerms,
} from '@/feature/account/component/TermModal';

import styles from '@/page/snorose/PolicyPage/PolicyPage.module.css';

export default function OptionalConsentTermsPage() {
  const navigate = useNavigate();

  return (
    <div className={`${styles.container} ${styles.withMultilineTitle}`}>
      <CloseAppBar
        alignRight
        onClose={() => navigate(ROUTE.mypageOptionalConsent)}
      />

      <h1 className={styles.title}>{ANALYTICS_CONSENT_TITLE}</h1>
      <section className={styles.contentWrapper}>
        <article className={styles.content}>
          <AnalyticsConsentTerms
            summaryTitleClassName={styles.summaryTitle}
            firstClauseClassName={styles.firstClause}
          />
        </article>
      </section>
    </div>
  );
}
