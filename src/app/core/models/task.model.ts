export type StorageEngine = 'DS_STORAGE' | 'INDEXED_DB';

export interface TaskItem {
  id: string;
  title: string;
  category: 'Architecture' | 'Frontend' | 'Database' | 'DevOps';
  status: 'PENDING' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  updatedAt: string;
}
