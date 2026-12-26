import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useLocation, useNavigate } from 'react-router-dom';

import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import {
  BackAppBar,
  FetchLoading,
  ServerErrorFallback,
  WriteButton,
} from '@/shared/component';
import { ROLE } from '@/shared/constant';
import { useAuth } from '@/shared/hook';
import { getBoard } from '@/shared/lib';

import { NoticeBar } from '@/feature/board/component';
import useNotice from '@/feature/board/hook/useNotice';

import styles from './NoticeListPage.module.css';

export default function NoticeListPage() {
  const { pathname } = useLocation();

  const currentBoardTextId = pathname.split('/')[2];
  const currentBoard = getBoard(currentBoardTextId);

  return (
    <div className={styles.container}>
      <BackAppBar
        title={
          currentBoardTextId === 'notice'
            ? '공지사항'
            : `${currentBoard.title} 공지`
        }
      />

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            resetKeys={[currentBoardTextId]}
            FallbackComponent={ErrorFallback}
          >
            <Suspense
              fallback={<FetchLoading>공지글 불러오는 중...</FetchLoading>}
            >
              <NoticeList
                boardId={currentBoard.id}
                textId={currentBoardTextId}
              />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}

function NoticeList({ boardId, textId }: { boardId: number; textId: string }) {
  const navigate = useNavigate();
  const { userInfo } = useAuth();

  const { data: noticeList } = useNotice(boardId);

  return (
    <>
      <div className={styles.content}>
        {Array.isArray(noticeList) && noticeList.length > 0 ? (
          noticeList.map((post) => (
            <NoticeBar
              key={post.postId}
              data={post}
              onClick={() => {
                if (textId === 'exam-review') {
                  navigate(`/board/exam-review-notice/post/${post.postId}`);
                } else if (textId === 'event') {
                  navigate(`/board/event-notice/post/${post.postId}`);
                } else {
                  navigate(`/board/${textId}/post/${post.postId}`);
                }
              }}
            />
          ))
        ) : (
          <div className={styles.empty}>
            <FetchLoading animation={false}>공지글이 없습니다.</FetchLoading>
          </div>
        )}
      </div>

      {userInfo?.userRoleId === ROLE.admin && textId === 'notice' && (
        <WriteButton to={`/board/${textId}/post-write`} />
      )}
    </>
  );
}

function ErrorFallback({
  error,
  resetErrorBoundary,
}: {
  error: Error;
  resetErrorBoundary: () => void;
}) {
  const status = isAxiosError(error) ? error.response?.status : undefined;

  if (status === 403) {
    return (
      <FetchLoading animation={false}>
        공지를 조회할 권한이 없습니다.
      </FetchLoading>
    );
  }

  if (status === 404) {
    return (
      <FetchLoading animation={false}>공지를 불러오지 못했습니다.</FetchLoading>
    );
  }

  return <ServerErrorFallback reset={resetErrorBoundary} />;
}
