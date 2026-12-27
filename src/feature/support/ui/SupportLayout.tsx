import { CloseAppBar, Profile } from '@/shared/component';
import { useAuth } from '@/shared/hook';

import { SubmitButton } from '@/feature/support/ui';

import styles from './SupportLayout.module.css';

type SupportFormViewProps = {
  disabled: boolean;
  onSubmit: () => void;
  dropdown: React.ReactNode;
  children: React.ReactNode;
};

export default function SupportLayout({
  disabled,
  onSubmit,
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
        <SubmitButton onClick={onSubmit} disabled={disabled}>
          등록
        </SubmitButton>
      </CloseAppBar>

      <div className={styles.dropdown}>{dropdown}</div>

      <Profile userRoleId={userInfo.userRoleId} nickname={userInfo.nickname} />

      <div className={styles.form}>{children}</div>
    </div>
  );
}
