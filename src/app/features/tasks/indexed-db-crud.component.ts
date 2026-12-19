import { Component, inject, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TaskStateService } from '../../core/services/task-state.service';
import { TaskItem } from '../../core/models/task.model';

@Component({
  selector: 'app-indexed-db-crud',
  standalone: false,
  template: `
    <div class="mb-3">
      <h2 class="m-0">IndexedDB Asynchronous CRUD</h2>
      <p class="text-color-secondary mt-1">
        Transactional browser database storage bridged to reactive Signals.
      </p>
    </div>

    <app-task-form />

    <p-card>
      <p-table
        [value]="taskState.idbTasks()"
        [loading]="taskState.loading()"
        [paginator]="true"
        [rows]="5"
        dataKey="id"
        responsiveLayout="scroll"
      >
        <ng-template #header>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Updated</th>
            <th style="width: 9rem">Actions</th>
          </tr>
        </ng-template>

        <ng-template #body let-task>
          <tr>
            <td class="font-medium">{{ task.title }}</td>
            <td>{{ task.category }}</td>
            <td>
              <p-tag [value]="task.priority" [severity]="getPrioritySeverity(task.priority)" />
            </td>
            <td>{{ task.status }}</td>
            <td>{{ task.updatedAt | date: 'short' }}</td>
            <td>
              <div class="flex gap-1">
                <p-button
                  icon="pi pi-pencil"
                  [rounded]="true"
                  [text]="true"
                  (onClick)="editTask(task)"
                />
                <p-button
                  icon="pi pi-trash"
                  [rounded]="true"
                  [text]="true"
                  severity="danger"
                  (onClick)="confirmDelete(task)"
                />
              </div>
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td colspan="6" class="text-center p-4">No records in IndexedDB.</td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>
  `,
})
export class IndexedDbCrudComponent implements OnInit {
  readonly taskState = inject(TaskStateService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);

  ngOnInit(): void {
    this.taskState.setActiveEngine('INDEXED_DB');
  }

  editTask(task: TaskItem): void {
    this.taskState.selectForEdit(task);
  }

  confirmDelete(task: TaskItem): void {
    this.confirmationService.confirm({
      message: `Delete "${task.title}" from IndexedDB?`,
      header: 'Confirm Deletion',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        await this.taskState.removeTask(task.id, 'INDEXED_DB');
        this.messageService.add({
          severity: 'warn',
          summary: 'Deleted',
          detail: 'Removed from IndexedDB',
        });
      },
    });
  }

  getPrioritySeverity(priority: TaskItem['priority']): 'success' | 'warn' | 'danger' {
    switch (priority) {
      case 'HIGH':
        return 'danger';
      case 'MEDIUM':
        return 'warn';
      default:
        return 'success';
    }
  }
}
