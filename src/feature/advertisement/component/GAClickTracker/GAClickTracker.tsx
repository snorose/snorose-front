import { GAEventParams, trackEvent } from '@/feature/advertisement/lib';

export default function GAClickTracker({
  children,
  ...props
}: GAEventParams & {
  children: React.ReactNode;
}) {
  return <div onClick={() => trackEvent({ ...props })}>{children}</div>;
}
