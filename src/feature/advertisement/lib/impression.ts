type ImpressionParams = {
  event: 'banner_impression';
  bannerId: number;
  bannerName: string;
  placement: string;
  position: number | null;
};

export function trackImpression(data: ImpressionParams) {
  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push(data);
}
