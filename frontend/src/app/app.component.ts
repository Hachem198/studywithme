import { Component, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { LucideLogOut, LucideMenu, LucidePlus } from '@lucide/angular';
import { filter } from 'rxjs';

import { AuthService } from './core/auth.service';
import { ToastService } from './core/toast.service';
import { coverGradient, initials } from './shared/cover';
import { AvatarComponent } from './shared/avatar/avatar.component';
import { SubjectService } from './subjects/subject.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, AvatarComponent, LucideMenu, LucidePlus, LucideLogOut],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class App {
  readonly auth = inject(AuthService);
  readonly subjects = inject(SubjectService);
  readonly toasts = inject(ToastService);
  private readonly router = inject(Router);

  readonly menuOpen = signal(false);
  readonly url = signal(this.router.url);

  constructor() {
    this.auth.restore();
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.url.set(this.router.url);
        this.menuOpen.set(false);
      });

    effect(() => {
      if (this.auth.user()) {
        this.subjects.load();
      }
    });
  }

  logout(): void {
    this.auth.logout();
  }

  activeId(): string | null {
    const match = this.url().match(/^\/subjects\/(\d+)/);
    return match?.[1] ?? null;
  }

  letters(title: string): string {
    return initials(title);
  }

  background(id: string): string {
    return coverGradient(id);
  }

  roleLabel(): string {
    return this.auth.user()?.role === 'admin' ? 'Admin' : 'Étudiant';
  }
}
