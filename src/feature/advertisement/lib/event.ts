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
      notificationId: number;
      adId: number;
      campaignId: string;
      landingType: 'internal_page' | 'external_url';
    }
  | {
      event: 'notification_impression';
      notificationId: number;
      adId: number;
      campaignId: string;
    };

export function trackEvent(data: GAEventParams) {
  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push(data);
}
