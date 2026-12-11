import { useSuspenseQuery } from '@tanstack/react-query';

import { QUERY_KEY, STALE_TIME } from '@/shared/constant';

import { getNoticeList } from '@/feature/board/apis';

export default function useNotice(boardId: number) {
  return useSuspenseQuery({
    queryKey: [QUERY_KEY.notices, boardId],
    queryFn: () => getNoticeList(boardId),
    staleTime: STALE_TIME.noticeList,
  });
}
