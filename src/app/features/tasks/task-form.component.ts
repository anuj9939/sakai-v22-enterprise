import { Component, inject, signal, effect } from '@angular/core';
import { MessageService } from 'primeng/api';
import { TaskStateService } from '../../core/services/task-state.service';
import { TaskItem } from '../../core/models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: false,
  template: `
    <p-card
      [header]="taskState.selectedTask() ? 'Update Record' : 'Create New Record'"
      class="mb-4"
    >
      <div class="grid formgrid p-fluid">
        <div class="field col-12 md:col-4">
          <label class="font-medium mb-2 block">Task Title</label>
          <input
            pInputText
            [ngModel]="title()"
            (ngModelChange)="title.set($event)"
            placeholder="e.g., Implement Signal Store"
            class="w-full"
          />
        </div>

        <div class="field col-12 md:col-3">
          <label class="font-medium mb-2 block">Category</label>
          <p-select
            [options]="categories"
            [ngModel]="category()"
            (ngModelChange)="category.set($event)"
            class="w-full"
          />
        </div>

        <div class="field col-12 md:col-2">
          <label class="font-medium mb-2 block">Priority</label>
          <p-select
            [options]="priorities"
            [ngModel]="priority()"
            (ngModelChange)="priority.set($event)"
            class="w-full"
          />
        </div>

        <div class="field col-12 md:col-3">
          <label class="font-medium mb-2 block">Status</label>
          <p-select
            [options]="statuses"
            [ngModel]="status()"
            (ngModelChange)="status.set($event)"
            class="w-full"
          />
        </div>
      </div>

      <div class="flex justify-content-end gap-2 mt-2">
        @if (taskState.selectedTask()) {
          <p-button
            label="Cancel"
            icon="pi pi-times"
            severity="secondary"
            [outlined]="true"
            (onClick)="resetForm()"
          />
        }
        <p-button
          [label]="taskState.selectedTask() ? 'Update' : 'Save'"
          icon="pi pi-check"
          [disabled]="!title().trim()"
          (onClick)="onSubmit()"
        />
      </div>
    </p-card>
  `,
})
export class TaskFormComponent {
  readonly taskState = inject(TaskStateService);
  private readonly messageService = inject(MessageService);

  readonly title = signal('');
  readonly category = signal<TaskItem['category']>('Frontend');
  readonly priority = signal<TaskItem['priority']>('MEDIUM');
  readonly status = signal<TaskItem['status']>('PENDING');

  readonly categories: TaskItem['category'][] = ['Architecture', 'Frontend', 'Database', 'DevOps'];
  readonly priorities: TaskItem['priority'][] = ['LOW', 'MEDIUM', 'HIGH'];
  readonly statuses: TaskItem['status'][] = ['PENDING', 'IN_PROGRESS', 'DONE'];

  constructor() {
    effect(() => {
      const selected = this.taskState.selectedTask();
      if (selected) {
        this.title.set(selected.title);
        this.category.set(selected.category);
        this.priority.set(selected.priority);
        this.status.set(selected.status);
      } else {
        this.title.set('');
        this.category.set('Frontend');
        this.priority.set('MEDIUM');
        this.status.set('PENDING');
      }
    });
  }

  async onSubmit(): Promise<void> {
    if (!this.title().trim()) return;

    const isEdit = !!this.taskState.selectedTask();
    await this.taskState.upsertTask({
      title: this.title().trim(),
      category: this.category(),
      priority: this.priority(),
      status: this.status(),
    });

    this.messageService.add({
      severity: 'success',
      summary: isEdit ? 'Updated' : 'Created',
      detail: `Record saved to ${this.taskState.activeEngine()}`,
    });
  }

  resetForm(): void {
    this.taskState.selectForEdit(null);
  }
}
