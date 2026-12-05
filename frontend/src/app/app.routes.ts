import { Routes } from '@angular/router';

import { LoginComponent } from './auth/login.component';
import { RegisterComponent } from './auth/register.component';
import { adminGuard } from './core/admin.guard';
import { authGuard } from './core/auth.guard';
import { SubjectDetailComponent } from './subjects/subject-detail.component';
import { SubjectFormComponent } from './subjects/subject-form.component';
import { SubjectListComponent } from './subjects/subject-list.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'subjects' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'subjects', component: SubjectListComponent, canActivate: [authGuard] },
  { path: 'subjects/new', component: SubjectFormComponent, canActivate: [authGuard, adminGuard] },
  {
    path: 'subjects/:id/edit',
    component: SubjectFormComponent,
    canActivate: [authGuard, adminGuard],
  },
  { path: 'subjects/:id', component: SubjectDetailComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'subjects' },
];
