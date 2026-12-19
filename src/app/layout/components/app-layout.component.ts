import { Component, inject } from '@angular/core';
import { LayoutService } from '../../core/services/layout.service';

@Component({
  selector: 'app-layout',
  standalone: false,
  template: `
    <div
      class="layout-wrapper"
      [class.sidebar-inactive]="layout.desktopMenuInactive()"
      [class.mobile-sidebar-active]="layout.mobileMenuActive()"
    >
      <p-toast />
      <p-confirmdialog />

      <app-topbar />
      <app-sidebar />
      <div class="layout-mask" (click)="layout.closeMobileMenu()"></div>

      <main class="layout-main-container">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AppLayoutComponent {
  readonly layout = inject(LayoutService);
}
