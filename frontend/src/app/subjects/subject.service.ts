import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';

import { apiMessage } from '../core/api-message';
import { ApiSuccess, Subject } from '../core/models';
import { ToastService } from '../core/toast.service';

export interface SubjectWrite {
  title: string;
  description: string;
}

@Injectable({ providedIn: 'root' })
export class SubjectService {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);

  readonly subjects = signal<Subject[]>([]);
  readonly current = signal<Subject | null>(null);
  readonly error = signal<string | null>(null);
  readonly loaded = signal(false);

  load(): void {
    this.error.set(null);
    this.http.get<ApiSuccess<Subject[]>>('/api/subjects').subscribe({
      next: (res) => {
        this.subjects.set(res.data.map((subject) => this.normalize(subject)));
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
        const subject = this.normalize(res.data);
        this.current.set(subject);
        onDone?.(subject);
      },
      error: (error: unknown) => {
        console.error('[subjects] load one failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  create(body: SubjectWrite, cover: File | null, onDone?: (subject: Subject) => void): void {
    this.error.set(null);
    this.http.post<ApiSuccess<Subject>>('/api/subjects', this.payload(body, cover)).subscribe({
      next: (res) => {
        const subject = this.normalize(res.data);
        this.subjects.update((list) => [subject, ...list.filter((item) => item.id !== subject.id)]);
        this.current.set(subject);
        onDone?.(subject);
      },
      error: (error: unknown) => this.fail('[subjects] create failed', error),
    });
  }

  update(
    id: string,
    body: SubjectWrite,
    cover: File | null,
    onDone?: (subject: Subject) => void,
  ): void {
    this.error.set(null);
    this.http
      .patch<ApiSuccess<Subject>>(`/api/subjects/${id}`, this.payload(body, cover))
      .subscribe({
        next: (res) => {
          const subject = this.normalize(res.data);
          this.subjects.update((list) => list.map((item) => (item.id === id ? subject : item)));
          this.current.set(subject);
          onDone?.(subject);
        },
        error: (error: unknown) => this.fail('[subjects] update failed', error),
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
      error: (error: unknown) => this.fail('[subjects] delete failed', error),
    });
  }

  private payload(body: SubjectWrite, cover: File | null): SubjectWrite | FormData {
    if (!cover) {
      return body;
    }
    console.info('[subjects] uploading cover');
    const data = new FormData();
    data.append('title', body.title);
    data.append('description', body.description);
    data.append('cover', cover);
    return data;
  }

  private normalize(subject: Subject): Subject {
    return {
      ...subject,
      id: String(subject.id),
      description: subject.description ?? '',
      coverPath: subject.coverPath ?? null,
    };
  }

  private fail(scope: string, error: unknown): void {
    console.error(scope, error);
    const message = apiMessage(error);
    this.error.set(message);
    this.toast.show(message, 'error');
  }
}
