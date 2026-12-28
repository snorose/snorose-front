import type { LoaderFunctionArgs } from 'react-router-dom';

import { isMaintenanceBlockedError } from '@/feature/maintenance/access';
import { readInquiry } from '@/feature/support/api';
import { REPORT_SUB_GROUP, ReportSubGroup } from '@/feature/support/data';

function forbiddenInquiryResponse(code: unknown) {
  return new Response(JSON.stringify({ code }), {
    status: 403,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export function validateReportWriteLoader({ params }: LoaderFunctionArgs) {
  const { reportType } = params;

  if (!reportType || !REPORT_SUB_GROUP.includes(reportType as ReportSubGroup)) {
    throw new Response('Not Found', { status: 404 });
  }

  return {
    subGroup: reportType as ReportSubGroup,
  };
}

export const inquiryEditLoader = async ({ params }: LoaderFunctionArgs) => {
  const { postId: postIdParam } = params;
  const inquiryId = Number(postIdParam);

  try {
    const post = await readInquiry(inquiryId);

    if (post.status === 'COMPLETED') {
      throw forbiddenInquiryResponse(6102);
    }

    return post;
  } catch (error) {
    if (isMaintenanceBlockedError(error) || error instanceof Response) {
      throw error;
    }

    const status = error.response?.status;
    const code = error.response?.data?.code;

    switch (status) {
      case 403:
        throw forbiddenInquiryResponse(code);
      case 404:
        throw new Response('Not Found', { status: 404 });
      default:
        throw new Response('Internal Server Error', { status: 500 });
    }
  }
};
