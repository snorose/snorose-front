import calendarImage from '../component/PopUp/calendar.png';
import eventImage from '../component/PopUp/event.png';
import newBoardImage from '../component/PopUp/newBoard.png';
import recruitmentImage from '../component/PopUp/recruiting.png';
import { addDateDays, getKstDate } from '../lib/popups';

const recruitment = {
  description: [
    '- 모집 일정: (서류제출) 12.14~12.28',
    '- 지원자격: 스노로즈 정회원인 숙명인',
    '- 문의: [문의 및 신고 게시판](/inquiry/write)',
    '- 자세한 내용은 [관련 공지](/board/notice/post/1940123)를 참고해주시길 바랍니다.',
  ].join('\n'),
  imageUrl: recruitmentImage,
};

export const LOCAL_POPUPS = [
  {
    ...recruitment,
    id: 1,
    displayOrder: 0,
    title: '2027년 스노로즈 신입 리자 모집',
    startDate: '2026-12-14',
    endDate: '2026-12-27',
  },
  {
    ...recruitment,
    id: 2,
    displayOrder: 1,
    title: '‼️D-day‼️ 2027년 스노로즈 신입 리자 모집',
    startDate: '2026-12-28',
    endDate: '2026-12-28',
  },
  {
    id: 3,
    displayOrder: 2,
    title: '숙플레이스 및 주거 게시판 오픈 이벤트 안내',
    description: [
      '숙플레이스와 주거 게시판 오픈을 기념해 후기 이벤트가 진행됩니다.',
      '',
      '- 참여 기간: 2026년 9월 1일(화) ~ 9월 22일(화)',
      '- 참여 방법: 숙플레이스 또는 주거 게시판에 필수 해시태그와 조건에 맞춰 후기 작성',
      '- 보상: 조건 충족 참여자 전원 10 point, 우수 작성자 추가 20 point 지급',
      '- [스노로즈 공지](/board/notice/post/1915197)',
    ].join('\n'),
    imageUrl: newBoardImage,
    startDate: '2026-08-30',
    endDate: '2026-09-05',
  },
  {
    id: 4,
    displayOrder: 3,
    title: '[캘린더] 12월 스노로즈 일정',
    imageUrl: calendarImage,
    startDate: '2026-11-28',
    endDate: '2026-12-10',
  },
];

// 사용자용 조회 API 확인 전 사용하는 데이터다. 관리자 상세 응답의 필드를 따른다.
export function createMockPopups() {
  const today = getKstDate();
  const create = (
    id,
    title,
    displayOrder,
    startOffset,
    endOffset,
    description,
    imageUrl
  ) => {
    const startDate = addDateDays(today, startOffset);
    const endDate = addDateDays(today, endOffset);
    return {
      id,
      title,
      displayOrder,
      description,
      imageUrl,
      startDate,
      endDate,
      status:
        today < startDate ? 'SCHEDULED' : today > endDate ? 'ENDED' : 'ACTIVE',
      createdAt: `${addDateDays(today, -7)}T10:00:00`,
      updatedAt: null,
    };
  };
  return [
    create(2, '[캘린더] 스노로즈 주요 일정', 1, -1, 5, null, calendarImage),
    create(
      1,
      '[공지] 스노로즈 소식',
      0,
      -2,
      7,
      '**스노로즈 공지를 확인해 주세요.**\n\n- 게시 기간에만 표시되는 팝업입니다.\n- 관리자에서 등록한 순서로 표시됩니다.\n\n[공지 게시판 보기](/board/notice)\n\n[스노로즈 인스타그램](https://www.instagram.com/snorose1906/)',
      null
    ),
    create(
      3,
      '[이벤트] 커뮤니티 이벤트 안내',
      2,
      2,
      7,
      '예약된 팝업은 시작일부터 표시됩니다.',
      eventImage
    ),
    create(
      4,
      '[종료] 지난 운영 안내',
      3,
      -7,
      -1,
      '종료된 팝업은 표시하지 않습니다.',
      null
    ),
  ];
}
