import { Link } from 'react-router-dom';

import calendarImage from './calendar.png';
import styles from './PopUpContents.module.css';
import privacyConsentTableImage from './privacyConsentTable.png';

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
 * @property {string | import('react').ReactNode | null} [description] - 팝업 섹션 설명
 * @property {(string | { key: string, content: import('react').ReactNode })[] | null} [contentList] - 본문 내용 배열 (리스트 아이템)
 * @property {PopupLink[] | null} [link] - 링크 목록
 * @property {string | null} [image] - 이미지 경로
 * @property {string} startDate - 시작 날짜 (YYYY-MM-DD)
 * @property {string} endDate - 종료 날짜 (YYYY-MM-DD)
 */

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
    title: '개인정보처리방침 개정 안내',
    description: (
      <div className={styles.popupSectionParagraphs}>
        <p className={styles.popupSectionContent}>
          보다 나은 서비스 제공 및 이용환경 개선을 위하여 스노로즈의
          개인정보처리방침 및 개인정보 수집·이용 동의문이 개정됩니다.
        </p>
        <p className={styles.popupSectionContent}>
          이번 개정에는 서비스 이용 분석 도구(Google Analytics 4, 이하 GA4)의
          도입에 따른 정보 처리 사항, 개인정보 관리 기준의 구체화 및 이용자의
          권리 보호의 구체화 등이 반영되었습니다.
        </p>
        <p className={styles.popupSectionContent}>
          <strong>서비스 이용 분석의 기본 설정값은 ‘허용’일 예정</strong>
          이며,{' '}
          <strong className={styles.nowrap}>
            이용자는 마이페이지의 개인정보 및 설정 관리
          </strong>
          에서 서비스 이용 분석을{' '}
          <strong>언제든지 허용하거나 거부할 수 있습니다. </strong>
          <strong className={styles.nowrap}>
            (2027년 2월 1일부터 설정 확인 가능)
          </strong>
        </p>
        <p className={styles.popupSectionContent}>
          자세한 변경사항은{' '}
          <Link
            className={styles.popupSectionLink}
            to='/board/notice/post/1941300'
          >
            개인정보처리방침 개정 안내 공지사항
          </Link>
          을 통해 확인해 주세요.
        </p>
      </div>
    ),
    contentList: [
      {
        key: '개정 공고일',
        content: (
          <>
            <strong>개정 공고일:</strong> 2027년 1월 1일
          </>
        ),
      },
      {
        key: '개정 시행일',
        content: (
          <>
            <strong>개정 시행일:</strong> 2027년 2월 1일
          </>
        ),
      },
    ],
    image: privacyConsentTableImage,
    startDate: '2027-01-01',
    endDate: '2027-02-01',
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

          {section.description &&
            (typeof section.description === 'string' ? (
              <p className={styles.popupSectionContent}>
                {section.description}
              </p>
            ) : (
              section.description
            ))}

          {(section.contentList || section.link) && (
            <ul
              className={`${styles.popupSectionContent} ${styles.popupSectionContentList}`}
            >
              {section.contentList?.map((item) => {
                const isStructuredItem =
                  typeof item === 'object' && item !== null && 'key' in item;

                return (
                  <li
                    key={isStructuredItem ? item.key : item}
                    className={styles.popupSectionListItem}
                  >
                    {isStructuredItem ? item.content : item}
                  </li>
                );
              })}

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
