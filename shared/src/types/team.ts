export interface Team {
  id: string;
  name: string;
  slug: string;
  description?: string;
  ownerId: string;
  memberIds: string[];
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
