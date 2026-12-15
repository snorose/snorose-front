export type ImpressionParams =
  | {
      event: 'banner_impression';
      bannerId: number;
      bannerName: string;
      placement: string;
      position: number | null;
    }
  | {
      event: 'notification_impression';
      campaign_id: string;
      ad_id: number;
      landing_type: 'internal_page' | 'external_url';
    };

export function trackEvent(data: ImpressionParams) {
  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push(data);
}
