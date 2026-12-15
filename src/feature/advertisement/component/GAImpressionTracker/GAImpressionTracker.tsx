import { useCallback, useRef } from 'react';

import { useImpressionObserver } from '@/feature/advertisement/hook';
import { type ImpressionParams, trackEvent } from '@/feature/advertisement/lib';

export default function GAImpressionTracker({
  children,
  impressionTime = 3000,
  ...props
}: ImpressionParams & { impressionTime?: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const handleImpression = useCallback(() => {
    trackEvent({
      ...props,
    });
  }, [props]);

  useImpressionObserver(ref, handleImpression, impressionTime);

  return <div ref={ref}>{children}</div>;
}
