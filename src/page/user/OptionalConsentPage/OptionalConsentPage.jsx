import { useContext, useState } from 'react';
import { Link, useOutlet } from 'react-router-dom';

import { IconMultiInfoCircle } from '@snorose/icons';

import { BackAppBar, Chip, ConfirmModal, Switch } from '@/shared/component';
import { ROUTE } from '@/shared/constant';
import { ModalContext } from '@/shared/context';

import styles from './OptionalConsentPage.module.css';

const CONSENT_TITLE = '서비스 이용 분석을 위한 개인정보 수집 및 이용';

const WITHDRAW_CONSENT_MODAL_ID = 'withdraw-analytics-consent';
const WITHDRAW_CONSENT_MODAL_TEXT = {
  title: '이용 분석 동의를 철회할까요?',
  description: `<span class="${styles.withdrawDescription}">철회 이후 Google Analytics 4를<br />통한 이용 분석이 중단됩니다.</span>`,
  cancelText: '취소',
  confirmText: '동의 철회',
};

export default function OptionalConsentPage() {
  const [isEnabled, setIsEnabled] = useState(false);
  const termsPage = useOutlet();
  const { modal, setModal } = useContext(ModalContext);

  const handleToggle = () => {
    if (isEnabled) {
      setModal({ id: WITHDRAW_CONSENT_MODAL_ID });
      return;
    }

    setIsEnabled(true);
  };

  if (termsPage) return termsPage;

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
              onToggle={handleToggle}
            />
          </div>
          <Link
            to={ROUTE.mypageOptionalConsentTerms}
            className={styles.details}
          >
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
      {modal.id === WITHDRAW_CONSENT_MODAL_ID && (
        <ConfirmModal
          modalText={WITHDRAW_CONSENT_MODAL_TEXT}
          onConfirm={() => setIsEnabled(false)}
        >
          <p className={styles.withdrawNote}>
            기존 서비스 이용에는 영향을 주지 않습니다.
          </p>
        </ConfirmModal>
      )}
    </section>
  );
}
