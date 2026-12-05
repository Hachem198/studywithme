import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';

import { apiMessage } from './api-message';
import { ApiSuccess, DirectoryUser } from './models';

@Injectable({ providedIn: 'root' })
export class DirectoryService {
  private readonly http = inject(HttpClient);

  readonly users = signal<DirectoryUser[]>([]);
  readonly error = signal<string | null>(null);
  readonly loaded = signal(false);

  load(): void {
    if (this.loaded()) {
      return;
    }
    this.error.set(null);
    this.http.get<ApiSuccess<DirectoryUser[]>>('/api/users').subscribe({
      next: (res) => {
        this.users.set(res.data.map((person) => ({ id: String(person.id), name: person.name })));
        this.loaded.set(true);
        console.log(`[users] listed count=${res.data.length}`);
      },
      error: (error: unknown) => {
        console.error('[users] load failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }
}
