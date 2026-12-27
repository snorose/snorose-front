import { CloseAppBar, Profile } from '@/shared/component';
import { useAuth } from '@/shared/hook';

import { SubmitButton } from '@/feature/support/component';

import styles from './SupportPageLayout.module.css';

type SupportFormViewProps = {
  disabled: boolean;
  onClick: () => void;
  dropdown: React.ReactNode;
  children: React.ReactNode;
};

export default function SupportPageLayout({
  disabled,
  onClick,
  dropdown,
  children,
}: SupportFormViewProps) {
  const { userInfo } = useAuth();

  if (!userInfo) {
    return null;
  }

  return (
    <div className={styles.container}>
      <CloseAppBar backgroundColor={'#fbfdff'}>
        <SubmitButton onClick={onClick} disabled={disabled}>
          등록
        </SubmitButton>
      </CloseAppBar>

      <div className={styles.dropdown}>{dropdown}</div>

      <Profile userRoleId={userInfo.userRoleId} nickname={userInfo.nickname} />

      <div className={styles.form}>{children}</div>
    </div>
  );
}
