import { Component, inject } from '@angular/core';
import { LayoutService } from '../../core/services/layout.service';
import { TaskStateService } from '../../core/services/task-state.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  template: `
    <aside class="layout-sidebar">
      <div>
        <div class="text-xs font-semibold uppercase text-color-secondary mb-3 px-2 tracking-wider">
          Storage Engines
        </div>

        <ul class="list-none p-0 m-0 flex flex-column gap-2">
          <li>
            <a
              routerLink="/ds-storage"
              routerLinkActive="bg-primary text-primary-contrast shadow-1"
              (click)="layout.closeMobileMenu()"
              class="flex align-items-center justify-content-between p-3 border-round cursor-pointer no-underline text-color hover:surface-hover transition-colors"
            >
              <span class="flex align-items-center gap-2 font-medium">
                <i class="pi pi-database"></i>
                <span>DS Storage (Local)</span>
              </span>
              <p-badge [value]="taskState.dsCount()" />
            </a>
          </li>

          <li>
            <a
              routerLink="/indexed-db"
              routerLinkActive="bg-primary text-primary-contrast shadow-1"
              (click)="layout.closeMobileMenu()"
              class="flex align-items-center justify-content-between p-3 border-round cursor-pointer no-underline text-color hover:surface-hover transition-colors"
            >
              <span class="flex align-items-center gap-2 font-medium">
                <i class="pi pi-server"></i>
                <span>IndexedDB Store</span>
              </span>
              <p-badge [value]="taskState.idbCount()" severity="success" />
            </a>
          </li>
        </ul>
      </div>

      @if (auth.currentUser(); as user) {
        <div class="border-top-1 surface-border pt-3 mt-4 lg:hidden">
          <div class="flex align-items-center gap-2 px-2 mb-3">
            <div
              class="w-2rem h-2rem border-circle bg-primary text-primary-contrast flex align-items-center justify-content-center font-bold text-sm"
            >
              {{ user.name.charAt(0).toUpperCase() }}
            </div>
            <div class="flex flex-column overflow-hidden">
              <span
                class="font-semibold text-sm white-space-nowrap overflow-hidden text-overflow-ellipsis"
              >
                {{ user.name }}
              </span>
              <span class="text-xs text-color-secondary">{{ user.roles[0] }}</span>
            </div>
          </div>

          <p-button
            label="Sign Out"
            icon="pi pi-sign-out"
            severity="danger"
            [outlined]="true"
            styleClass="w-full"
            size="small"
            (onClick)="auth.logout()"
          />
        </div>
      }
    </aside>
  `,
})
export class AppSidebarComponent {
  readonly layout = inject(LayoutService);
  readonly taskState = inject(TaskStateService);
  readonly auth = inject(AuthService);
}
