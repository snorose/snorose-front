import type { FallbackProps } from 'react-error-boundary';

import { isAxiosError } from 'axios';

import { ServerErrorFallback } from '@/shared/component';

export default function PointLogListErrorFallback({
  error,
  resetErrorBoundary,
}: FallbackProps) {
  const status = isAxiosError(error)
    ? (error.response?.status ?? error.status)
    : undefined;

  if (status === 404) {
    return <p>적립된 포인트 내역이 없어요</p>;
  }

  return <ServerErrorFallback reset={resetErrorBoundary} />;
}
