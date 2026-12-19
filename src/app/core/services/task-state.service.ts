import { Injectable, inject, signal, computed } from '@angular/core';
import { TaskItem, StorageEngine } from '../models/task.model';
import { DsStorageService } from './local-storage.service';
import { IndexedDbService } from './indexed-db.service';

@Injectable({ providedIn: 'root' })
export class TaskStateService {
  private readonly dsStorage = inject(DsStorageService);
  private readonly indexedDb = inject(IndexedDbService);

  private readonly _dsTasks = signal<TaskItem[]>([]);
  private readonly _idbTasks = signal<TaskItem[]>([]);
  private readonly _selectedTask = signal<TaskItem | null>(null);
  private readonly _activeEngine = signal<StorageEngine>('DS_STORAGE');
  private readonly _loading = signal<boolean>(false);

  readonly dsTasks = this._dsTasks.asReadonly();
  readonly idbTasks = this._idbTasks.asReadonly();
  readonly selectedTask = this._selectedTask.asReadonly();
  readonly activeEngine = this._activeEngine.asReadonly();
  readonly loading = this._loading.asReadonly();

  readonly dsCount = computed(() => this._dsTasks().length);
  readonly idbCount = computed(() => this._idbTasks().length);
  readonly totalRecords = computed(() => this.dsCount() + this.idbCount());

  constructor() {
    this.loadDsTasks();
    this.loadIdbTasks();
  }

  setActiveEngine(engine: StorageEngine): void {
    this._activeEngine.set(engine);
    this._selectedTask.set(null);
  }

  selectForEdit(task: TaskItem | null): void {
    this._selectedTask.set(task);
  }

  loadDsTasks(): void {
    this._dsTasks.set(this.dsStorage.getAll());
  }

  async loadIdbTasks(): Promise<void> {
    this._loading.set(true);
    try {
      const items = await this.indexedDb.getAll();
      this._idbTasks.set(items);
    } finally {
      this._loading.set(false);
    }
  }

  async upsertTask(payload: Omit<TaskItem, 'id' | 'updatedAt'>): Promise<void> {
    const editingId = this._selectedTask()?.id;
    const engine = this._activeEngine();

    if (engine === 'DS_STORAGE') {
      const updated = this.dsStorage.save(payload, editingId);
      this._dsTasks.set(updated);
    } else {
      this._loading.set(true);
      try {
        const updated = await this.indexedDb.save(payload, editingId);
        this._idbTasks.set(updated);
      } finally {
        this._loading.set(false);
      }
    }

    this._selectedTask.set(null);
  }

  async removeTask(id: string, engine: StorageEngine): Promise<void> {
    if (this._selectedTask()?.id === id) {
      this._selectedTask.set(null);
    }

    if (engine === 'DS_STORAGE') {
      this._dsTasks.set(this.dsStorage.delete(id));
    } else {
      this._loading.set(true);
      try {
        this._idbTasks.set(await this.indexedDb.delete(id));
      } finally {
        this._loading.set(false);
      }
    }
  }
}
