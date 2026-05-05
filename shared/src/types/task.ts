export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done' | 'cancelled';
export type TaskPriority = 'critical' | 'high' | 'medium' | 'low';
export type TaskType = 'story' | 'bug' | 'task' | 'epic' | 'subtask';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  projectId: string;
  sprintId?: string;
  assigneeId?: string;
  reporterId: string;
  parentId?: string;
  storyPoints?: number;
  tags: string[];
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}
