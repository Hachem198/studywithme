import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';

import { apiMessage } from '../core/api-message';
import { ApiSuccess, Subject } from '../core/models';

export interface SubjectWrite {
  title: string;
  description: string;
}

@Injectable({ providedIn: 'root' })
export class SubjectService {
  private readonly http = inject(HttpClient);

  readonly subjects = signal<Subject[]>([]);
  readonly current = signal<Subject | null>(null);
  readonly error = signal<string | null>(null);
  readonly loaded = signal(false);

  load(): void {
    this.loaded.set(false);
    this.error.set(null);
    this.http.get<ApiSuccess<Subject[]>>('/api/subjects').subscribe({
      next: (res) => {
        this.subjects.set(res.data);
        this.loaded.set(true);
      },
      error: (error: unknown) => {
        console.error('[subjects] load failed', error);
        this.error.set(apiMessage(error));
        this.loaded.set(true);
      },
    });
  }

  loadOne(id: string, onDone?: (subject: Subject) => void): void {
    this.current.set(null);
    this.error.set(null);
    this.http.get<ApiSuccess<Subject>>(`/api/subjects/${id}`).subscribe({
      next: (res) => {
        this.current.set(res.data);
        onDone?.(res.data);
      },
      error: (error: unknown) => {
        console.error('[subjects] load one failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  create(body: SubjectWrite, onDone?: (subject: Subject) => void): void {
    this.error.set(null);
    this.http.post<ApiSuccess<Subject>>('/api/subjects', body).subscribe({
      next: (res) => {
        this.subjects.update((list) => [res.data, ...list]);
        this.current.set(res.data);
        onDone?.(res.data);
      },
      error: (error: unknown) => {
        console.error('[subjects] create failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  update(id: string, body: SubjectWrite, onDone?: (subject: Subject) => void): void {
    this.error.set(null);
    this.http.patch<ApiSuccess<Subject>>(`/api/subjects/${id}`, body).subscribe({
      next: (res) => {
        this.subjects.update((list) => list.map((item) => (item.id === id ? res.data : item)));
        this.current.set(res.data);
        onDone?.(res.data);
      },
      error: (error: unknown) => {
        console.error('[subjects] update failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  remove(id: string, onDone?: () => void): void {
    this.error.set(null);
    this.http.delete(`/api/subjects/${id}`, { responseType: 'text' }).subscribe({
      next: () => {
        this.subjects.update((list) => list.filter((item) => item.id !== id));
        if (this.current()?.id === id) {
          this.current.set(null);
        }
        onDone?.();
      },
      error: (error: unknown) => {
        console.error('[subjects] delete failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }
}
