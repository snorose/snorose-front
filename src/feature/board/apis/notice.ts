import { authAxios, defaultAxios } from '@/axios';

type Notice = {
  postId: number;
  userRoleId: number;
  isWriter: boolean;
  isLiked: boolean;
  isScrapped: boolean;
  userDisplay: string;
  title: string;
  content: string;
  likeCount: number;
  commentCount: number;
  scrapCount: number;
  createdAt: string;
  isEdited: boolean;
  isWriterWithdrawn: boolean;
  thumbnail: string;
};

export async function getNoticeList(boardId: number): Promise<Notice[]> {
  const response = await authAxios.get(`/v1/notices/boards/${boardId}`);
  return response.data.result;
}

export async function getNoticeLine(
  boardId: number
): Promise<Pick<Notice, 'title'>> {
  const response = await authAxios.get(`/v1/notices/boards/${boardId}/top`);
  return response.data.result;
}

export async function getHomeNotice(): Promise<Pick<Notice, 'title'>> {
  const response = await defaultAxios.get('/v1/notices/home');
  return response.data.result;
}
