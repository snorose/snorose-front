import { BackAppBar } from '@/shared/component';
import { ROUTE } from '@/shared/constant';

export default function OptionalConsentPage() {
  return (
    <section>
      <BackAppBar
        title='선택 동의 관리'
        notFixed
        backNavTo={ROUTE.mypagePrivacySettings}
      />
    </section>
  );
}
