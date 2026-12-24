import { BackAppBar } from '@/shared/component';
import { ROUTE } from '@/shared/constant';

import { PolicyMenu } from '@/feature/my/component';

export default function PrivacySettingsPage() {
  return (
    <section>
      <BackAppBar
        title='개인정보 및 설정 관리'
        notFixed
        backNavTo={`${ROUTE.mypage}?tab=policy`}
      />
      <PolicyMenu
        items={[
          { label: '개인정보 처리방침', link: ROUTE.mypagePraivacyPoicy },
          { label: '서비스 이용 약관', link: ROUTE.mypageServicePolicy },
          { label: '선택 동의 관리', link: ROUTE.mypageOptionalConsent },
        ]}
      />
    </section>
  );
}
