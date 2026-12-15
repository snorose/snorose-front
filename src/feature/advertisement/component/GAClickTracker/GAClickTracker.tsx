import { GAEventParams, trackEvent } from '@/feature/advertisement/lib';

export default function GAClickTracker({
  data,
  children,
}: {
  data: GAEventParams;
  children: React.ReactNode;
}) {
  return <div onClick={() => trackEvent({ ...data })}>{children}</div>;
}
