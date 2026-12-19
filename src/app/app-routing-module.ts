import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppLayoutComponent } from './layout/components/app-layout.component';
import { LoginComponent } from './features/auth/login.component';
import { DsStorageCrudComponent } from './features/tasks/ds-storage-crud.component';
import { IndexedDbCrudComponent } from './features/tasks/indexed-db-crud.component';
import { authGuard, guestGuard, roleGuard } from './core/auth/auth.guard';

const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    component: LoginComponent,
  },
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'ds-storage', pathMatch: 'full' },
      {
        path: 'ds-storage',
        component: DsStorageCrudComponent,
      },
      {
        path: 'indexed-db',
        canActivate: [roleGuard(['ADMIN', 'DEVELOPER'])],
        component: IndexedDbCrudComponent,
      },
    ],
  },
  { path: '**', redirectTo: 'ds-storage' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { bindToComponentInputs: true })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
