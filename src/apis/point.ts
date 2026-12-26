import type {
  POINT_CATEGORY_ENUM,
  POINT_SOURCE_ENUM,
} from '@/feature/attendance/constant';

import { authAxios } from '@/axios';

export type PointLogEntry = {
  id: number;
  difference: number;
  category: keyof typeof POINT_CATEGORY_ENUM;
  sourceId: number;
  source: keyof typeof POINT_SOURCE_ENUM;
  sourceDetail: string | null;
  createdAt: string;
};

type PointLogResponse = {
  isSuccess: boolean;
  code: number;
  message: string;
  result: {
    hasNext: boolean;
    data: PointLogEntry[];
  };
};

/** 인증된 회원의 포인트 변경 내역을 생성 시간 역순으로 페이지당 20개 조회합니다. */
export async function getPointLogs(params: { page: number }) {
  const { data } = await authAxios.get<PointLogResponse>('/v1/points/log', {
    params,
  });

  return data.result;
}
