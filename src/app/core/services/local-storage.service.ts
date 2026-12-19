import { Injectable } from '@angular/core';
import { TaskItem } from '../models/task.model';
import { StorageUtils } from '../../shared/utils/storage.utils';

@Injectable({ providedIn: 'root' })
export class DsStorageService {
  private readonly STORAGE_KEY = 'sakai_v22_ds_tasks';

  getAll(): TaskItem[] {
    return StorageUtils.safeParse<TaskItem[]>(localStorage.getItem(this.STORAGE_KEY), []);
  }

  save(item: Omit<TaskItem, 'id' | 'updatedAt'>, existingId?: string): TaskItem[] {
    const current = this.getAll();
    const now = new Date().toISOString();

    let updated: TaskItem[];
    if (existingId) {
      updated = current.map((t) => (t.id === existingId ? { ...t, ...item, updatedAt: now } : t));
    } else {
      const created: TaskItem = { ...item, id: StorageUtils.generateId(), updatedAt: now };
      updated = [created, ...current];
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
    return updated;
  }

  delete(id: string): TaskItem[] {
    const updated = this.getAll().filter((t) => t.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
    return updated;
  }
}
