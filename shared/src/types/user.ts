export type UserRole = 'admin' | 'manager' | 'member' | 'viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  teamIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser extends User {
  token: string;
}
