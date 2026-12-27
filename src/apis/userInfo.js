import { authAxios } from '@/axios';

// TODO: 여러 화면에서 사용하는 공용 API 파일이라 전환 범위가 넓어 JSDoc으로 요청 타입을 선언했습니다.
// 호출부를 함께 검토한 뒤 TypeScript로 전환합니다.
/**
 * 현재 비밀번호를 확인해 회원 탈퇴를 요청합니다.
 * 비밀번호가 일치하지 않으면 서버는 400 오류(코드 2016)를 반환합니다.
 *
 * @param {{ currentPassword: string }} body - 현재 비밀번호를 담은 요청 본문
 */
export const withdrawAccount = async (body) => {
  const response = await authAxios.delete('/v1/users/withdraw', {
    data: body,
  });

  return response?.data;
};

export const getMyPageUserInfo = async () => {
  const response = await authAxios.get('/v1/users/mypage');

  return response?.data.result;
};

export const updateUserInfo = async (body) => {
  const response = await authAxios.patch('/v1/users/mypage', body);

  return response?.data;
};

export const updatePassword = async (body) => {
  const response = await authAxios.patch('/v1/users/mypage/password', body);

  return response?.data;
};

export const getMyPosts = async (params = {}) => {
  const response = await authAxios.get('/v1/users/mypage/posts', {
    params,
  });

  return response?.data.result;
};

export const getMyComments = async (params = {}) => {
  const response = await authAxios.get('/v1/users/mypage/comments', {
    params,
  });

  return response?.data.result;
};

export const getDownloadedExamReviews = async (params = {}) => {
  const response = await authAxios.get('/v1/users/mypage/reviewFileList', {
    params,
  });

  return response?.data.result;
};

const INQUIRY_REPORT_BOARD_NAME = {
  INQUIRY: '문의',
  REPORT: '신고',
};

export const readInquiryAndReportList = async (params = {}) => {
  const response = await authAxios.get('/v1/users/mypage/inquiries', {
    params,
  });

  const result = response?.data.result;
  const data = result.data.map((item) => ({
    ...item,
    boardName: INQUIRY_REPORT_BOARD_NAME[item.group],
  }));

  return {
    hasNext: result.hasNext,
    data,
  };
};

export const getScrapedExamReviews = async (params) => {
  const response = await authAxios.get('/v1/scraps/reviews', {
    params,
  });

  return response?.data.result;
};

export const getScrapedPosts = async (params) => {
  const response = await authAxios.get('/v1/scraps/posts', {
    params,
  });

  return response?.data.result;
};
