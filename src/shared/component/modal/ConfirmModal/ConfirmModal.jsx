import { useContext } from 'react';

import { DimModalLayout } from '@/shared/component';
import { ModalContext } from '@/shared/context/ModalContext';

import styles from './ConfirmModal.module.css';

// TODO: 여러 화면에서 사용하는 공용 컴포넌트라 전환 범위가 넓어 JSDoc으로 props 타입을 선언했습니다.
// 호출부를 함께 검토한 뒤 TSX로 전환합니다.
/**
 * 확인 또는 취소를 선택할 수 있는 모달을 표시합니다.
 *
 * @param {{
 *   modalText: {
 *     title: string,
 *     description?: string | null,
 *     confirmText: string,
 *     cancelText: string,
 *   },
 *   onConfirm: () => void,
 *   onCancel?: () => unknown,
 *   children?: import('react').ReactNode,
 *   confirmButtonClassName?: string,
 * }} props - 모달 문구, 확인·취소 동작, 추가 내용과 확인 버튼 스타일을 설정하는 속성
 */
export default function ConfirmModal({
  modalText,
  onConfirm,
  onCancel,
  children = null,
  confirmButtonClassName = '',
}) {
  const { modal, setModal } = useContext(ModalContext);

  const handleCancel = () => {
    onCancel?.() || setModal({ id: null, type: null });
  };

  const handleConfirm = () => {
    onConfirm();
    setModal({ id: null, type: null });
  };

  return (
    <DimModalLayout isOpen={modal?.id}>
      <div className={styles.top}>
        <h3
          className={styles.title}
          dangerouslySetInnerHTML={{ __html: modalText.title }}
        />
        {modalText.description && (
          <div
            className={styles.description}
            dangerouslySetInnerHTML={{ __html: modalText.description }}
          />
        )}
      </div>

      {children && <div className={styles.extraContent}>{children}</div>}

      <div className={styles.contentDivider} />

      <div className={styles.bottom}>
        <button
          className={`${styles.bottomButton} ${styles.leftHover}`}
          onClick={handleCancel}
        >
          {modalText.cancelText}
        </button>
        <div className={styles.buttonDivider} />
        <button
          className={`${styles.bottomButton} ${styles.rightHover} ${confirmButtonClassName}`}
          onClick={handleConfirm}
        >
          {modalText.confirmText}
        </button>
      </div>
    </DimModalLayout>
  );
}
