export type UserRole = 'ADMIN' | 'DEVELOPER' | 'VIEWER';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: AuthUser;
}
