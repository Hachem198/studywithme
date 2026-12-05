import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { apiMessage } from '../core/api-message';
import { ApiSuccess, Entry, EntryDraft, EntryUpdate, ShareDraft } from '../core/models';
import { ToastService } from '../core/toast.service';

@Injectable({ providedIn: 'root' })
export class EntryService {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);

  readonly entries = signal<Entry[]>([]);
  readonly shared = signal<Entry[]>([]);
  readonly error = signal<string | null>(null);
  readonly loaded = signal(false);
  readonly saving = signal(false);

  load(subjectId: string): void {
    this.entries.set([]);
    this.shared.set([]);
    this.loaded.set(false);
    this.error.set(null);
    forkJoin({
      entries: this.http.get<ApiSuccess<Entry[]>>(`/api/subjects/${subjectId}/entries`),
      shared: this.http.get<ApiSuccess<Entry[]>>(`/api/subjects/${subjectId}/shared`),
    }).subscribe({
      next: ({ entries, shared }) => {
        this.entries.set(entries.data.map((entry) => this.normalize(entry)));
        this.shared.set(shared.data.map((entry) => this.normalize(entry)));
        this.loaded.set(true);
        console.log(`[entries] loaded subject=${subjectId} shared=${shared.data.length}`);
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
        const entry = this.normalize(res.data);
        this.entries.update((list) => [entry, ...list]);
        onDone?.(entry);
      },
      error: (error: unknown) => this.fail('[entries] create failed', error),
    });
  }

  update(id: string, body: EntryUpdate, onDone?: (entry: Entry) => void): void {
    this.error.set(null);
    this.http.patch<ApiSuccess<Entry>>(`/api/entries/${id}`, body).subscribe({
      next: (res) => {
        const entry = this.normalize(res.data);
        this.entries.update((list) => list.map((item) => (item.id === id ? entry : item)));
        onDone?.(entry);
      },
      error: (error: unknown) => this.fail('[entries] update failed', error),
    });
  }

  remove(id: string, onDone?: () => void): void {
    this.error.set(null);
    this.http.delete(`/api/entries/${id}`, { responseType: 'text' }).subscribe({
      next: () => {
        this.entries.update((list) => list.filter((item) => item.id !== id));
        this.shared.update((list) => list.filter((item) => item.id !== id));
        onDone?.();
      },
      error: (error: unknown) => this.fail('[entries] delete failed', error),
    });
  }

  share(id: string, body: ShareDraft, onDone?: (entry: Entry | null) => void): void {
    this.error.set(null);
    this.saving.set(true);
    console.log(`[entries] share id=${id} scope=${body.scope}`);
    this.http.put<ApiSuccess<Entry>>(`/api/entries/${id}/share`, body).subscribe({
      next: (res) => {
        this.saving.set(false);
        const entry = this.normalize(res.data);
        this.entries.update((list) => list.map((item) => (item.id === id ? entry : item)));
        onDone?.(entry);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.fail('[entries] share failed', error);
        onDone?.(null);
      },
    });
  }

  unshare(id: string, onDone?: (ok: boolean) => void): void {
    this.error.set(null);
    this.saving.set(true);
    console.log(`[entries] unshare id=${id}`);
    this.http.delete(`/api/entries/${id}/share`, { responseType: 'text' }).subscribe({
      next: () => {
        this.saving.set(false);
        this.entries.update((list) =>
          list.map((item) => (item.id === id ? { ...item, share: null } : item)),
        );
        onDone?.(true);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.fail('[entries] unshare failed', error);
        onDone?.(false);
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

  private normalize(entry: Entry): Entry {
    return {
      ...entry,
      id: String(entry.id),
      subjectId: String(entry.subjectId),
      authorId: String(entry.authorId),
      share: entry.share
        ? {
            scope: entry.share.scope,
            recipients: entry.share.recipients.map((person) => ({
              id: String(person.id),
              name: person.name,
            })),
          }
        : null,
    };
  }

  private fail(scope: string, error: unknown): void {
    console.error(scope, error);
    const message = apiMessage(error);
    this.error.set(message);
    this.toast.show(message, 'error');
  }
}
