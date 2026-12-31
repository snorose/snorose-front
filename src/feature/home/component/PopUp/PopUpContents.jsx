import { Link } from 'react-router-dom';

import calendarImage from './calendar.png';
import newBoard from './newBoard.png';
import styles from './PopUpContents.module.css';
import recruitmentImage from './recruiting.png';

/**
 * @typedef {Object} PopupLink
 * @property {string} title - 링크 텍스트
 * @property {string} url - 링크 URL
 * @property {string} [prefix] - 링크 앞 문구
 * @property {string} [suffix] - 링크 뒤 문구
 * @property {boolean} [isExternal=false] - 외부 링크 여부 (true면 새 탭, false면 SPA 내부 이동)
 */

/**
 * @typedef {Object} PopupContent
 * @property {string} title - 팝업 섹션 제목
 * @property {string | null} description - 팝업 섹션 설명
 * @property {string[] | null} contentList - 본문 내용 배열 (리스트 아이템)
 * @property {PopupLink[] | null} link - 링크 목록
 * @property {string | null} image - 이미지 경로
 * @property {string} startDate - 시작 날짜 (YYYY-MM-DD)
 * @property {string} endDate - 종료 날짜 (YYYY-MM-DD)
 */

const RECRUITMENT_CONTENT = {
  image: recruitmentImage,
  contentList: [
    '모집 일정: (서류제출) 12.14~12.28',
    '지원자격: 스노로즈 정회원인 숙명인',
  ],
  link: [
    {
      prefix: '문의: ',
      title: '문의 및 신고 게시판',
      url: '/inquiry/write',
    },
    {
      prefix: '자세한 내용은 ',
      title: '관련 공지',
      url: '/board/notice/post/1940123',
      suffix: '를 참고해주시길 바랍니다.',
    },
  ],
};

const ADDITIONAL_RECRUITMENT_CONTENT = {
  contentList: ['모집 분야: 마케팅', '지원 마감: 2027년 1월 2일(토) 23:59까지'],
  link: [
    {
      title: '추가 모집 공지',
      url: '/board/notice/post/1941050',
    },
  ],
};

/** @type {PopupContent[]} */
const POPUP_CONTENTS = [
  {
    ...RECRUITMENT_CONTENT,
    title: '2027년 스노로즈 신입 리자 모집',
    startDate: '2026-12-14',
    endDate: '2026-12-27',
  },
  {
    ...RECRUITMENT_CONTENT,
    title: '‼️D-day‼️ 2027년 스노로즈 신입 리자 모집',
    startDate: '2026-12-28',
    endDate: '2026-12-28',
  },
  {
    ...ADDITIONAL_RECRUITMENT_CONTENT,
    title: '📣 2027년 스노로즈 신입 리자 추가 모집',
    startDate: '2026-12-29',
    endDate: '2027-01-01',
  },
  {
    ...ADDITIONAL_RECRUITMENT_CONTENT,
    title: '‼️D-day‼️ 2027년 스노로즈 신입 리자 추가 모집',
    startDate: '2027-01-02',
    endDate: '2027-01-02',
  },
  {
    title: '숙플레이스 및 주거 게시판 오픈 이벤트 안내',
    description:
      '숙플레이스와 주거 게시판 오픈을 기념해 후기 이벤트가 진행됩니다.',
    contentList: [
      '참여 기간: 2026년 9월 1일(화) ~ 9월 22일(화)',
      '참여 방법: 숙플레이스 또는 주거 게시판에 필수 해시태그와 조건에 맞춰 후기 작성',
      '보상: 조건 충족 참여자 전원 10 point, 우수 작성자 추가 20 point 지급',
    ],
    image: newBoard,
    link: [
      {
        title: '스노로즈 공지',
        url: '/board/notice/post/1915197',
        isExternal: false,
      },
    ],
    startDate: '2026-08-30',
    endDate: '2026-09-05',
  },
  {
    title: '[캘린더] 1월 스노로즈 일정',
    image: calendarImage,
    startDate: '2026-12-28',
    endDate: '2027-01-10',
  },
];

/** @type {string[]} */
const POPUP_INFO_CONTENTS = [
  '스노로즈 인스타그램(@snorose1906)에서 월별 스노로즈 일정을 확인할 수 있습니다.',
  '공식 문의 창구 [이메일(snorose1906@gmail.com), 카카오톡 1:1 문의] 이외의 문의는 받고 있지 않습니다. 공식 문의 창구 이외의 문의 글은 답변 없이 삭제될 수 있음을 알려드립니다.',
];

// 한국 시간대 기준 오늘 날짜 객체 생성
const getTodayInKorea = () => {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const koreaTime = new Date(utc + 9 * 3600000); // UTC+9
  koreaTime.setHours(0, 0, 0, 0);

  return koreaTime;
};

// 날짜 범위 내에 오늘이 있는지 확인
const isDateInRange = (today, startDate, endDate) => {
  const startStr = startDate?.trim?.() ?? startDate;
  const endStr = endDate?.trim?.() ?? endDate;

  const start = new Date(`${startStr}T00:00:00`);
  const end = new Date(`${endStr}T23:59:59`);

  return start <= today && today <= end;
};

// 유효한 컨텐츠 필터링 (날짜 기반)
export const getFilteredContents = () => {
  const todayInKorea = getTodayInKorea();

  return POPUP_CONTENTS.filter((section) =>
    isDateInRange(todayInKorea, section.startDate, section.endDate)
  );
};

export const PopUpContents = ({ filteredContents }) => {
  if (!filteredContents.length) {
    return null;
  }

  return (
    <div className={styles.popupSectionContainer}>
      {filteredContents.map((section) => (
        <div key={section.title} className={styles.popupSection}>
          {section.title && (
            <h3 className={styles.popupSectionTitle}>{section.title}</h3>
          )}

          {section.description && (
            <p className={styles.popupSectionContent}>{section.description}</p>
          )}

          {(section.contentList || section.link) && (
            <ul
              className={`${styles.popupSectionContent} ${styles.popupSectionContentList}`}
            >
              {section.contentList?.map((content) => (
                <li key={content} className={styles.popupSectionListItem}>
                  {content}
                </li>
              ))}

              {section.link?.map((link) => (
                <li key={link.title} className={styles.popupSectionListItem}>
                  {link.prefix}
                  {link.isExternal ? (
                    <a
                      className={styles.popupSectionLink}
                      href={link.url}
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      {link.title}
                    </a>
                  ) : (
                    <Link className={styles.popupSectionLink} to={link.url}>
                      {link.title}
                    </Link>
                  )}
                  {link.suffix}
                </li>
              ))}
            </ul>
          )}

          {section.image && (
            <img
              src={section.image}
              alt={section.title}
              className={styles.popupSectionImage}
            />
          )}
        </div>
      ))}

      {/* 유효한 컨텐츠가 있을 때만 표시 */}
      <div className={styles.popupSection}>
        <ul
          className={`${styles.popupSectionContentList} ${styles.popupSectionContent}`}
        >
          {POPUP_INFO_CONTENTS.map((content) => (
            <li
              key={content}
              className={`${styles.popupSectionListItem} ${styles.popupSectionInfo}`}
            >
              {content}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
