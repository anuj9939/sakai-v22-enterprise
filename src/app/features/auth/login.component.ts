import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { UserRole } from '../../core/auth/auth.model';

@Component({
  selector: 'app-login',
  standalone: false,
  template: `
    <div class="min-h-screen flex align-items-center justify-content-center surface-ground p-4">
      <p-card class="w-full md:w-28rem shadow-3">
        <ng-template #header>
          <div class="text-center pt-4">
            <h2 class="m-0 font-bold">SAKAI <span class="text-primary">v22</span></h2>
            <p class="text-color-secondary text-sm mt-1">Enterprise Authentication</p>
          </div>
        </ng-template>

        <div class="flex flex-column gap-3">
          <div>
            <label class="font-medium mb-2 block">Corporate Email</label>
            <input
              pInputText
              type="email"
              [ngModel]="email()"
              (ngModelChange)="email.set($event)"
              placeholder="developer@enterprise.com"
              class="w-full"
            />
          </div>

          <div>
            <label class="font-medium mb-2 block">Role Simulation</label>
            <p-select
              [options]="roles"
              [ngModel]="selectedRole()"
              (ngModelChange)="selectedRole.set($event)"
              class="w-full"
            />
          </div>

          <p-button
            label="Sign In"
            icon="pi pi-sign-in"
            styleClass="w-full mt-2"
            [disabled]="!email().trim()"
            (onClick)="handleLogin()"
          />
        </div>
      </p-card>
    </div>
  `,
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly email = signal('architect@sakai.dev');
  readonly selectedRole = signal<UserRole>('ADMIN');
  readonly roles: UserRole[] = ['ADMIN', 'DEVELOPER', 'VIEWER'];

  handleLogin(): void {
    this.authService.login(this.email().trim(), this.selectedRole());
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/ds-storage';
    this.router.navigateByUrl(returnUrl);
  }
}
