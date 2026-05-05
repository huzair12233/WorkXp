export type SprintStatus = 'planning' | 'active' | 'completed' | 'cancelled';

export interface Sprint {
  id: string;
  name: string;
  goal?: string;
  status: SprintStatus;
  projectId: string;
  startDate: Date;
  endDate: Date;
  velocity?: number;
  createdAt: Date;
  updatedAt: Date;
}
