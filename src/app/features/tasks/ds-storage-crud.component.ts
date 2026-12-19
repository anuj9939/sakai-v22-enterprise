import { Component, inject, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TaskStateService } from '../../core/services/task-state.service';
import { TaskItem } from '../../core/models/task.model';

@Component({
  selector: 'app-ds-storage-crud',
  standalone: false,
  template: `
    <div class="mb-3">
      <h2 class="m-0">DS Storage (LocalStorage) CRUD</h2>
      <p class="text-color-secondary mt-1">
        Synchronous persistence synced across components via Angular Signals.
      </p>
    </div>

    <app-task-form />

    <p-card>
      <p-table
        [value]="taskState.dsTasks()"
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
            <td colspan="6" class="text-center p-4">No records in DS Storage.</td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>
  `,
})
export class DsStorageCrudComponent implements OnInit {
  readonly taskState = inject(TaskStateService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);

  ngOnInit(): void {
    this.taskState.setActiveEngine('DS_STORAGE');
  }

  editTask(task: TaskItem): void {
    this.taskState.selectForEdit(task);
  }

  confirmDelete(task: TaskItem): void {
    this.confirmationService.confirm({
      message: `Delete "${task.title}" from DS Storage?`,
      header: 'Confirm Deletion',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        await this.taskState.removeTask(task.id, 'DS_STORAGE');
        this.messageService.add({
          severity: 'warn',
          summary: 'Deleted',
          detail: 'Removed from DS Storage',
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
