import { Component, inject } from '@angular/core';
import { LayoutService } from '../../core/services/layout.service';
import { TaskStateService } from '../../core/services/task-state.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: false,
  template: `
    <header class="layout-topbar">
      <div class="flex align-items-center gap-2 sm:gap-3">
        <p-button
          icon="pi pi-bars"
          [rounded]="true"
          [text]="true"
          (onClick)="layout.toggleMenu()"
          ariaLabel="Toggle Navigation"
        />
        <span class="font-bold text-lg sm:text-xl tracking-tight">
          SAKAI <span class="text-primary">v22</span>
        </span>
      </div>

      <div class="flex align-items-center gap-2 sm:gap-3">
        <span class="inline-flex align-items-center gap-2 text-xs sm:text-sm text-color-secondary">
          <span class="hidden sm:inline">Total Records:</span>
          <p-badge [value]="taskState.totalRecords()" severity="info" />
        </span>

        @if (auth.currentUser(); as user) {
          <span class="hidden md:inline-flex align-items-center gap-2 text-sm font-medium">
            <i class="pi pi-user text-primary"></i>
            {{ user.name }} ({{ user.roles[0] }})
          </span>
        }

        <p-button
          [icon]="layout.darkMode() ? 'pi pi-sun' : 'pi pi-moon'"
          [rounded]="true"
          [text]="true"
          (onClick)="layout.toggleDarkMode()"
          ariaLabel="Toggle Theme"
        />

        <p-button
          icon="pi pi-sign-out"
          [rounded]="true"
          [text]="true"
          severity="danger"
          class="hidden lg:inline-flex"
          (onClick)="auth.logout()"
          ariaLabel="Sign Out"
        />
      </div>
    </header>
  `,
})
export class AppTopbarComponent {
  readonly layout = inject(LayoutService);
  readonly taskState = inject(TaskStateService);
  readonly auth = inject(AuthService);
}
