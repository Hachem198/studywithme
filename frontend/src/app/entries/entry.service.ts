import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';

import { apiMessage } from '../core/api-message';
import { ApiSuccess, Entry, EntryDraft, EntryUpdate } from '../core/models';

@Injectable({ providedIn: 'root' })
export class EntryService {
  private readonly http = inject(HttpClient);

  readonly entries = signal<Entry[]>([]);
  readonly error = signal<string | null>(null);
  readonly loaded = signal(false);

  load(subjectId: string): void {
    this.entries.set([]);
    this.loaded.set(false);
    this.error.set(null);
    this.http.get<ApiSuccess<Entry[]>>(`/api/subjects/${subjectId}/entries`).subscribe({
      next: (res) => {
        this.entries.set(res.data);
        this.loaded.set(true);
      },
      error: (error: unknown) => {
        console.error('[entries] load failed', error);
        this.error.set(apiMessage(error));
        this.loaded.set(true);
      },
    });
  }

  create(subjectId: string, draft: EntryDraft, onDone?: (entry: Entry) => void): void {
    this.error.set(null);
    const url = `/api/subjects/${subjectId}/entries`;
    const request =
      draft.kind === 'file'
        ? this.http.post<ApiSuccess<Entry>>(url, this.toFormData(draft))
        : this.http.post<ApiSuccess<Entry>>(url, this.toJson(draft));

    request.subscribe({
      next: (res) => {
        this.entries.update((list) => [res.data, ...list]);
        onDone?.(res.data);
      },
      error: (error: unknown) => {
        console.error('[entries] create failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  update(id: string, body: EntryUpdate, onDone?: (entry: Entry) => void): void {
    this.error.set(null);
    this.http.patch<ApiSuccess<Entry>>(`/api/entries/${id}`, body).subscribe({
      next: (res) => {
        this.entries.update((list) => list.map((item) => (item.id === id ? res.data : item)));
        onDone?.(res.data);
      },
      error: (error: unknown) => {
        console.error('[entries] update failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  remove(id: string): void {
    this.error.set(null);
    this.http.delete(`/api/entries/${id}`, { responseType: 'text' }).subscribe({
      next: () => this.entries.update((list) => list.filter((item) => item.id !== id)),
      error: (error: unknown) => {
        console.error('[entries] delete failed', error);
        this.error.set(apiMessage(error));
      },
    });
  }

  private toJson(draft: EntryDraft): {
    kind: EntryDraft['kind'];
    title: string;
    body?: string;
    startsAt?: string;
    endsAt?: string;
  } {
    return {
      kind: draft.kind,
      title: draft.title,
      ...(draft.body ? { body: draft.body } : {}),
      ...(draft.startsAt ? { startsAt: draft.startsAt } : {}),
      ...(draft.endsAt ? { endsAt: draft.endsAt } : {}),
    };
  }

  private toFormData(draft: EntryDraft): FormData {
    const data = new FormData();
    data.append('kind', draft.kind);
    data.append('title', draft.title);
    if (draft.body) {
      data.append('body', draft.body);
    }
    if (draft.startsAt) {
      data.append('startsAt', draft.startsAt);
    }
    if (draft.endsAt) {
      data.append('endsAt', draft.endsAt);
    }
    if (draft.file) {
      data.append('file', draft.file);
    }
    return data;
  }
}
