export type GAEventParams =
  | {
      event: 'banner_click';
      bannerId: number;
      bannerName: string;
      placement: string;
      position: number | null;
    }
  | {
      event: 'banner_impression';
      bannerId: number;
      bannerName: string;
      placement: string;
      position: number | null;
    }
  | {
      event: 'notification_click';
      campaignId: string;
      adId: number;
      landingType: 'internal_page' | 'external_url';
      notificationId: number;
    }
  | {
      event: 'notification_impression';
      campaignId: string;
      adId: number;
      landingType: 'internal_page' | 'external_url';
      notificationId: number;
    };

export function trackEvent(data: GAEventParams) {
  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push(data);
}
