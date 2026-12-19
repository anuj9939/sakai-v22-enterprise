import { Injectable } from '@angular/core';
import { TaskItem } from '../models/task.model';
import { StorageUtils } from '../../shared/utils/storage.utils';

@Injectable({ providedIn: 'root' })
export class IndexedDbService {
  private readonly DB_NAME = 'SakaiV22EnterpriseDB';
  private readonly STORE_NAME = 'tasks';
  private readonly DB_VERSION = 1;

  private openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          db.createObjectStore(this.STORE_NAME, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(): Promise<TaskItem[]> {
    const db = await this.openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.STORE_NAME, 'readonly');
      const store = tx.objectStore(this.STORE_NAME);
      const req = store.getAll();

      req.onsuccess = () => {
        const items = (req.result as TaskItem[]).sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async save(item: Omit<TaskItem, 'id' | 'updatedAt'>, existingId?: string): Promise<TaskItem[]> {
    const db = await this.openDb();
    const record: TaskItem = {
      ...item,
      id: existingId ?? StorageUtils.generateId(),
      updatedAt: new Date().toISOString(),
    };

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(this.STORE_NAME, 'readwrite');
      tx.objectStore(this.STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    return this.getAll();
  }

  async delete(id: string): Promise<TaskItem[]> {
    const db = await this.openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(this.STORE_NAME, 'readwrite');
      tx.objectStore(this.STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    return this.getAll();
  }
}
