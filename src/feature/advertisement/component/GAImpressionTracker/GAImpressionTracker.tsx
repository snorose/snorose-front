import { useCallback, useRef } from 'react';

import { useImpressionObserver } from '@/feature/advertisement/hook';
import { type GAEventParams, trackEvent } from '@/feature/advertisement/lib';

export default function GAImpressionTracker({
  impressionTime = 3000,
  data,
  children,
}: {
  impressionTime?: number;
  data: GAEventParams;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleImpression = useCallback(() => {
    trackEvent({
      ...data,
    });
  }, [data]);

  useImpressionObserver(ref, handleImpression, impressionTime);

  return <div ref={ref}>{children}</div>;
}
