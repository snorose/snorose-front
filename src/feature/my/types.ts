import type { Role } from '@/shared/constant/role';

export type MyPageUserInfo = {
  loginId?: string;
  userName?: string;
  nickname?: string;
  email?: string;
  studentNumber?: string;
  major?: string;
  birthday?: string;
  balance?: number;
  userRoleId?: Role;
  blacklistType?: string | null;
};
