import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { ConfirmationService, MessageService } from 'primeng/api';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { PrimengSharedModule } from './shared/modules/primeng-shared.module';
import { authInterceptor } from './core/auth/auth.interceptor';

// Layout & Feature Components
import { AppLayoutComponent } from './layout/components/app-layout.component';
import { AppTopbarComponent } from './layout/components/app-topbar.component';
import { AppSidebarComponent } from './layout/components/app-sidebar.component';
import { LoginComponent } from './features/auth/login.component';
import { TaskFormComponent } from './features/tasks/task-form.component';
import { DsStorageCrudComponent } from './features/tasks/ds-storage-crud.component';
import { IndexedDbCrudComponent } from './features/tasks/indexed-db-crud.component';

@NgModule({
  declarations: [
    App,
    AppLayoutComponent,
    AppTopbarComponent,
    AppSidebarComponent,
    LoginComponent,
    TaskFormComponent,
    DsStorageCrudComponent,
    IndexedDbCrudComponent,
  ],
  imports: [BrowserModule, AppRoutingModule, PrimengSharedModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimationsAsync(),
    providePrimeNG({
      ripple: true,
      theme: {
        preset: Aura,
        options: {
          prefix: 'p',
          darkModeSelector: '.app-dark',
          cssLayer: false,
        },
      },
    }),
    MessageService,
    ConfirmationService,
  ],
  bootstrap: [App],
})
export class AppModule {}
