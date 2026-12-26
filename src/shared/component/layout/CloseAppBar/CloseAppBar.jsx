import { useNavigate } from 'react-router-dom';

import { IconX } from '@snorose/icons';

import styles from './CloseAppBar.module.css';

// TODO: 여러 화면에서 사용하는 공용 컴포넌트라 전환 범위가 넓어 JSDoc으로 props 타입을 선언했습니다.
// 호출부를 함께 검토한 뒤 TSX로 전환합니다.
/**
 * 닫기 버튼이 있는 상단 바를 표시합니다. 별도 닫기 동작을 지정하지 않으면 이전 화면으로 돌아갑니다.
 *
 * @param {{
 *   alignRight?: boolean,
 *   children?: import('react').ReactNode,
 *   stroke?: string,
 *   onClose?: () => void,
 *   notFixed?: boolean,
 *   backgroundColor?: string,
 * }} props - 버튼 정렬과 색상, 상단 바의 내용·위치, 닫기 동작을 설정하는 속성
 */
export default function CloseAppBar({
  alignRight = false,
  children,
  stroke = 'black',
  onClose = undefined,
  notFixed = false,
  backgroundColor,
}) {
  const navigate = useNavigate();

  return (
    <div
      className={styles.appBar}
      style={{
        justifyContent: `${alignRight ? 'flex-end' : 'space-between'}`,
        backgroundColor: backgroundColor ? backgroundColor : '#fff',
        position: notFixed ? 'relative' : 'fixed',
      }}
    >
      <IconX
        className={styles.close}
        width={22}
        height={22}
        color={stroke}
        onClick={onClose ? onClose : () => navigate(-1)}
      />

      {children}
    </div>
  );
}
