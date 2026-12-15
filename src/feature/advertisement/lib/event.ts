export type GAEventParams =
  | {
      event: 'banner_impression';
      bannerId: number;
      bannerName: string;
      placement: string;
      position: number | null;
    }
  | {
      event: 'notification_click';
      campaign_id: string;
      ad_id: number;
      landing_type: 'internal_page' | 'external_url';
      notification_id: number;
    }
  | {
      event: 'notification_impression';
      campaign_id: string;
      ad_id: number;
      landing_type: 'internal_page' | 'external_url';
      notification_id: number;
    };

export function trackEvent(data: GAEventParams) {
  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push(data);
}
