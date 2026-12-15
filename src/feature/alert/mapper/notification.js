import { DateTime } from '@/shared/lib';

import { CATEGORY } from '@/feature/alert/constant';

const category = {
  ...CATEGORY,
  REPORT: '신고',
  INQUIRY: '문의',
};

export function toNotificationItem({
  id,
  title,
  body,
  isRead,
  createdAt,
  url,
  isExternal = false,
  filter,
  campaignId,
  adId,
}) {
  const normalizedCategory =
    typeof filter === 'string' ? filter.toUpperCase() : 'ETC';

  return {
    id,
    title,
    content: body,
    isRead: Boolean(isRead),
    createdAt: DateTime.format(createdAt, 'MD_HM'),
    url: typeof url === 'string' ? url.trim() : '',
    isExternal: Boolean(isExternal),
    category: normalizedCategory,
    categoryLabel: category[normalizedCategory] || '기타',
    isAd: typeof campaignId === 'string' && typeof adId === 'number',
    campaignId,
    adId,
  };
}
