import { useContext, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import {
  IconBookmark,
  IconBookmarkFill,
  IconBuilding,
  IconCalendar,
  IconClapperboard,
  IconComment,
  IconEllipsis,
  IconHeart,
  IconHeartFill,
  IconLocation,
  IconMultiCloudLogo,
  IconPerson,
} from '@snorose/icons';
import { useQuery } from '@tanstack/react-query';

import {
  BackAppBar,
  Badge,
  FetchLoading,
  PrimaryButton,
} from '@/shared/component';
import { LIKE_TYPE, QUERY_KEY, ROLE, TOAST } from '@/shared/constant';
import { ModalContext } from '@/shared/context/ModalContext';
import { useAuth, useToast } from '@/shared/hook';
import { useModalReset } from '@/shared/hook/useBlocker';
import { DateTime, getBoard } from '@/shared/lib';

import {
  AttachmentSwiper,
  FullScreenAttachment,
} from '@/feature/attachment/component';
import { PostModalRenderer } from '@/feature/board/component';
import { useDeletePostHandler } from '@/feature/board/hook/useDeletePostHandler';
import { CommentInput, CommentListSuspense } from '@/feature/comment/component';
import { useCommentContext } from '@/feature/comment/context';
import { GuideModal } from '@/feature/event/component';
import EventContent from '@/feature/event/component/EventContent/EventContent';
import { EVENT_GUIDE_MODAL_OPTIONS } from '@/feature/event/constant';
import { isUrlValid } from '@/feature/event/lib';
import { useLike } from '@/feature/like/hook';
import { useScrap } from '@/feature/scrap/hook';

import { NotFoundPage } from '@/page/etc';

import { getEventContent } from '@/apis';

import styles from './EventPage.module.css';

export default function EventPage() {
  const { postId } = useParams();

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentBoard = getBoard(pathname.split('/')[2]);
  const { userInfo } = useAuth();

  const { setModal } = useContext(ModalContext);

  // 페이지 언마운트 시 모달 상태 초기화
  useModalReset();

  const { data, isLoading, error, isError } = useQuery({
    queryKey: QUERY_KEY.post(postId),
    queryFn: () => getEventContent(postId),
    staleTime: 1000 * 60 * 5,
    enabled: !!currentBoard?.id && !!postId,
  });

  const { handleDelete } = useDeletePostHandler(currentBoard?.id);

  const handleEdit = () => {
    setModal({ id: null, type: null });
    navigate(`./edit`);
  };

  const handleShare = async () => {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(url);
      toast.success('링크가 복사되었어요');
    } catch (error) {
      toast.error('링크 복사에 실패했어요');
    }
  };

  // 신청 시간 판단
  const now = Date.now();
  const hasApplyLink = Boolean(data?.link?.trim() && isUrlValid(data.link));

  const openDraw =
    data?.startAt != null ? new Date(data.startAt).getTime() : undefined;
  const closeDraw =
    data?.endAt != null ? new Date(data.endAt).getTime() : undefined;
  const announceDraw =
    data?.announceAt != null ? new Date(data.announceAt).getTime() : undefined;

  // 신청 버튼 상태 계산
  const effectiveEndAt = closeDraw ?? announceDraw;

  const hasOpen = openDraw !== undefined;
  const hasEnd = effectiveEndAt !== undefined;

  const beforeOpen = hasOpen && now < openDraw;
  const closed = hasEnd && now > effectiveEndAt;

  const opened = (() => {
    // 상시 오픈
    if (!hasOpen && !hasEnd) {
      return true;
    }

    // 시작일만 있는 경우
    if (hasOpen && !hasEnd) {
      return now >= openDraw;
    }

    // 종료일만 있는 경우
    if (!hasOpen && hasEnd) {
      return now <= effectiveEndAt;
    }

    // 시작일 + 종료일 모두 있는 경우
    return now >= openDraw && now <= effectiveEndAt;
  })();

  const [open, setOpen] = useState(false);
  const [clickedImageIndex, setClickedImageIndex] = useState(0);

  // '신청하기'버튼 누르면 폼으로 이동
  const handleApplyClick = () => {
    if (!hasApplyLink) return;
    if (!isUrlValid(data.link, { open: true })) {
      toast.error(TOAST.EVENT.FAIL);
    }
  };

  // 로딩과 에러 상태에 따라 조건부 렌더링
  if (isLoading) {
    return (
      <>
        <BackAppBar notFixed />
        <FetchLoading>게시글 불러오는 중...</FetchLoading>
      </>
    );
  }

  if (error?.response?.status === 404) {
    return <NotFoundPage />;
  }

  if (isError) {
    return (
      <>
        <BackAppBar notFixed />
        <FetchLoading animation={false}>
          게시글을 불러오지 못했습니다.
        </FetchLoading>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <BackAppBar notFixed />
        <FetchLoading animation={false}>
          게시글을 찾을 수 없습니다.
        </FetchLoading>
      </>
    );
  }

  return (
    <div className={styles.container}>
      {clickedImageIndex === 0 ? (
        <BackAppBar backgroundColor='var(--white-2)' />
      ) : (
        <FullScreenAttachment
          attachmentUrls={data.attachments ?? []}
          clickedImageIndex={clickedImageIndex}
          setClickedImageIndex={setClickedImageIndex}
        />
      )}

      <div className={styles.blueContainer}>
        <MetaContainer
          userDisplay={data.userDisplay}
          userRoleId={data.userRoleId}
          authorBadgeRoleId={ROLE.admin}
          createdAt={data.createdAt}
          isEdited={data.isEdited}
          isNotice={data.isNotice}
          isWriter={data.isWriter}
          isCommentAlertConsent={data.isCommentAlertConsent}
        />

        <div className={styles.titleContainer}>
          <h1 className={styles.title}>{data.title}</h1>
          <span className={styles.views}>
            &nbsp;&nbsp;{(data.viewCount ?? 0).toLocaleString()} views
          </span>
        </div>

        <div className={styles.eventContainer}>
          {['연극/뮤지컬'].includes(data.category) && (
            <div className={styles.host}>
              <IconClapperboard
                width={20}
                height={20}
                color={'var(--grey-4)'}
              />
              <p>공연명</p>
              <p className={styles.data}>{data.host}</p>
            </div>
          )}
          {['영화'].includes(data.category) && (
            <div className={styles.host}>
              <IconClapperboard
                width={20}
                height={20}
                color={'var(--grey-4)'}
              />
              <p>영화명</p>
              <p className={styles.data}>{data.host}</p>
            </div>
          )}
          {['기타'].includes(data.category) && (
            <div className={styles.host}>
              <IconBuilding width={20} height={20} color={'var(--grey-4)'} />
              <p>주최</p>
              <p className={styles.data}>{data.host}</p>
            </div>
          )}

          {['연극/뮤지컬', '영화'].includes(data.category) && (
            <div className={styles.place}>
              <IconLocation width={20} height={20} color={'var(--grey-4)'} />
              <p>장소</p>
              <p className={styles.data}>{data.place}</p>
            </div>
          )}

          {data.drawCount?.trim() && (
            <div className={styles.drawCount}>
              <IconPerson width={20} height={20} color={'var(--grey-4)'} />
              <p>추첨 인원</p>
              <p className={styles.data}>{data.drawCount.trim()}</p>
            </div>
          )}

          {(data.startAt != null || data.endAt != null) && (
            <div className={styles.applicationDate}>
              <IconCalendar width={20} height={20} color={'var(--grey-4)'} />
              <p>응모 날짜</p>
              <p className={styles.data}>
                {data.startAt && (
                  <>
                    시작일 : {DateTime.format(data.startAt, 'YMD_HM')}
                    <br />
                  </>
                )}
                {data.endAt && (
                  <>종료일 : {DateTime.format(data.endAt, 'YMD_HM')}</>
                )}
              </p>
            </div>
          )}

          {data.announceAt && (
            <div className={styles.announceDate}>
              <IconCalendar width={20} height={20} color={'var(--grey-4)'} />
              <p>당첨자 발표일</p>
              <p className={styles.data}>
                {DateTime.format(data.announceAt, 'YMD_HM')}
              </p>
            </div>
          )}

          <EventContent content={data.content} />
          {data.attachments?.length > 0 && (
            <AttachmentSwiper
              data={data}
              setClickedImageIndex={setClickedImageIndex}
            />
          )}

          <div className={styles.note}>
            <p>
              ※ 공식 문의 창구 (이메일(snorose1906@gmail.com), 카카오톡 1:1
              문의) 이외의 문의는 받고 있지 않습니다. 공식 문의 창구 이외의 문의
              글은 답변 없이 삭제될 수 있음을 알려드립니다.
            </p>
          </div>

          {hasApplyLink && beforeOpen && (
            <PrimaryButton className={styles.button} disabled>
              응모 시작 전이에요
            </PrimaryButton>
          )}

          {hasApplyLink && opened && (
            <>
              <PrimaryButton
                className={styles.button}
                onClick={() => setOpen(true)}
              >
                신청하기
              </PrimaryButton>

              {open && (
                <GuideModal
                  boardName='event'
                  options={EVENT_GUIDE_MODAL_OPTIONS}
                  onConfirm={handleApplyClick}
                  onClose={() => setOpen(false)}
                  onIsLast='신청하기'
                />
              )}
            </>
          )}

          {hasApplyLink && closed && (
            <PrimaryButton className={styles.button} disabled>
              응모 마감
            </PrimaryButton>
          )}
        </div>

        <ActionContainer
          isNotice={data.isNotice}
          commentCount={data.commentCount}
          isLiked={data.isLiked}
          likeCount={data.likeCount}
          isScrapped={data.isScrapped}
          scrapCount={data.scrapCount}
        />
      </div>

      <CommentContainer
        isNotice={data.isNotice}
        userInfo={userInfo.userRoleId}
      />

      <PostModalRenderer
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleShare={handleShare}
      />
    </div>
  );
}

function MetaContainer({
  userDisplay,
  userRoleId,
  authorBadgeRoleId,
  createdAt,
  isEdited,
  isNotice,
  isWriter,
}) {
  const { setModal } = useContext(ModalContext);

  const onMenuOpen = () => {
    const id = isWriter ? 'my-post-more-options' : 'event-post-more-option';

    setModal({
      id,
      type: null,
    });
  };

  const showMeatBallIcon = !isNotice || isWriter;
  const badgeRoleId = authorBadgeRoleId ?? userRoleId;
  const showBadge =
    badgeRoleId === ROLE.official ||
    (badgeRoleId === ROLE.admin && userDisplay !== '익명송이');

  return (
    <div className={styles.metaContainer}>
      <div className={styles.meta}>
        <IconMultiCloudLogo
          width={25}
          height={16}
          role='img'
          aria-label='로고'
        />
        <p>{userDisplay || 'Unknown'}</p>
        {showBadge && (
          <Badge
            userRoleId={badgeRoleId}
            className={styles.badge}
            width={18}
            height={18}
          />
        )}
        <p className={styles.dot}>·</p>
        <p>
          {createdAt ? DateTime.format(createdAt, 'YMD_HM') : ''}{' '}
          {isEdited && '(수정됨)'}
        </p>
      </div>

      <div className={styles.actions}>
        {showMeatBallIcon && (
          <div className={styles.meatBall} onClick={onMenuOpen}>
            <IconEllipsis width={18} height={4} color='var(--grey-3-1)' />
          </div>
        )}
      </div>
    </div>
  );
}

function ActionContainer({
  isNotice,
  commentCount,
  isLiked,
  likeCount,
  isScrapped,
  scrapCount,
}) {
  const { postId } = useParams();

  const { inputFocus, focusedItem } = useCommentContext();
  const { scrap, unscrap } = useScrap();
  const { like, unlike } = useLike({
    type: LIKE_TYPE.post,
    sourceId: postId,
  });

  return (
    <div className={styles.actionContainer}>
      <div
        className={styles.count}
        style={{
          display: isNotice ? 'none' : 'flex',
          backgroundColor:
            focusedItem === 'post' ? 'var(--blue-1)' : 'transparent',
        }}
        onClick={inputFocus}
      >
        <IconComment
          width={18}
          height={15}
          color={'var(--blue-3)'}
          styles={{
            paddingTop: '0.1rem',
          }}
        />
        <p>댓글 {commentCount.toLocaleString()}</p>
      </div>
      <div
        className={styles.count}
        onClick={() => (isLiked ? unlike.mutate() : like.mutate())}
      >
        {isLiked ? (
          <IconHeartFill width={16} height={18} color='var(--pink-2)' />
        ) : (
          <IconHeart width={16} height={18} color='var(--pink-2)' />
        )}
        <p>공감 {likeCount.toLocaleString()}</p>
      </div>
      <div
        className={styles.count}
        onClick={() => (isScrapped ? unscrap.mutate() : scrap.mutate())}
      >
        {isScrapped ? (
          <IconBookmarkFill width={13} height={16} color={'var(--green-2)'} />
        ) : (
          <IconBookmark width={13} height={16} color={'var(--green-2)'} />
        )}
        <p>스크랩 {scrapCount.toLocaleString()}</p>
      </div>
    </div>
  );
}

function CommentContainer({ isNotice, userInfo }) {
  return (
    <>
      {isNotice ? (
        <div className={styles.whiteBox} />
      ) : (
        <>
          <CommentListSuspense />
          {userInfo === 4 && <CommentInput />}
        </>
      )}
    </>
  );
}
