import { useMemo } from 'react';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEY, TOAST } from '@/shared/constant';
import { useToast } from '@/shared/hook';

import { useLogout } from '@/feature/auth/hooks';

import { getMyPageUserInfo, withdrawAccount } from '@/apis';

const useAuth = () => {
  const queryClient = useQueryClient();
  const { mutate: logout } = useLogout();
  const { toast } = useToast();

  const hasToken = !!localStorage.getItem('accessToken');

  const {
    data: userInfo,
    isFetching,
    isSuccess,
  } = useQuery({
    queryKey: [QUERY_KEY.userInfo],
    queryFn: getMyPageUserInfo,
    enabled: hasToken,
    staleTime: 1000 * 60 * 60 * 7,
    gcTime: 1000 * 60 * 60 * 7,
  });

  const status = useMemo(() => {
    if (isFetching) {
      return 'loading';
    }

    if (isSuccess) {
      return 'authenticated';
    }

    return 'unauthenticated';
  }, [isFetching, isSuccess]);

  // TODO: 여러 화면에서 사용하는 공용 훅이라 전환 범위가 넓어 JSDoc으로 탈퇴 함수의 타입을 선언했습니다.
  // 호출부를 함께 검토한 뒤 TypeScript로 전환합니다.
  /**
   * 탈퇴에 성공하면 안내 메시지를 표시하고 로그아웃합니다.
   * 탈퇴에 실패하면 서버 오류 메시지를 표시합니다.
   *
   * @param {string} currentPassword - 회원이 입력한 현재 비밀번호
   * @param {{ onSuccess?: () => void, onError?: () => void }} [callbacks] - 탈퇴 성공 또는 실패 후 실행할 콜백
   */
  const withdraw = async (currentPassword, { onSuccess, onError } = {}) => {
    try {
      await withdrawAccount({
        currentPassword,
      });
      toast.success(TOAST.USER.withdraw);
      logout();

      if (onSuccess !== undefined) {
        onSuccess();
      }
    } catch ({ response }) {
      toast.error(response.data.message);

      if (onError !== undefined) {
        onError();
      }
    }
  };

  const invalidUserInfoQuery = () => {
    queryClient.invalidateQueries([QUERY_KEY.userInfo]);
  };

  return {
    userInfo: userInfo ?? {},
    status,
    withdraw,
    invalidUserInfoQuery,
  };
};

export default useAuth;
