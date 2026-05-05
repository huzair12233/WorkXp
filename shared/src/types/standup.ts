export interface StandupPost {
  id: string;
  userId: string;
  teamId: string;
  yesterday: string;
  today: string;
  blockers?: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  postedAt: Date;
  createdAt: Date;
}
