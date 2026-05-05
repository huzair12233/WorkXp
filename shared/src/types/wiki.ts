export interface WikiPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  projectId: string;
  parentId?: string;
  authorId: string;
  lastEditorId: string;
  version: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}
