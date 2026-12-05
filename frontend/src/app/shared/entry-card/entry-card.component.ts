import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideFileText, LucidePencil, LucideShare2, LucideTrash } from '@lucide/angular';

import { AuthService } from '../../core/auth.service';
import { toDatetimeLocal, toIso } from '../../core/dates';
import { Entry, ShareScope } from '../../core/models';
import { EntryService } from '../../entries/entry.service';
import { KindLabelPipe } from '../kind-label.pipe';
import { TimeAgoPipe } from '../time-ago.pipe';
import { AvatarComponent } from '../avatar/avatar.component';

@Component({
  selector: 'app-entry-card',
  imports: [
    DatePipe,
    NgTemplateOutlet,
    ReactiveFormsModule,
    KindLabelPipe,
    TimeAgoPipe,
    AvatarComponent,
    LucideTrash,
    LucidePencil,
    LucideFileText,
    LucideShare2,
  ],
  templateUrl: './entry-card.component.html',
  styleUrl: './entry-card.component.css',
})
export class EntryCardComponent {
  private readonly auth = inject(AuthService);
  private readonly entries = inject(EntryService);
  private readonly fb = inject(FormBuilder);

  @Input({ required: true }) entry!: Entry;
  @Input() variant: 'card' | 'file' | 'event' | 'message' = 'card';
  @Input() upcoming = false;
  @Input() inbound = false;
  @Output() delete = new EventEmitter<Entry>();
  @Output() openImage = new EventEmitter<Entry>();
  @Output() share = new EventEmitter<Entry>();

  private readonly shareLabels: Record<ShareScope, string> = {
    user: 'Une personne',
    group: 'Un groupe',
    everyone: 'Tout le monde',
  };

  editing = false;
  confirmingDelete = false;
  readonly editForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    body: [''],
    startsAt: [''],
    endsAt: [''],
  });

  canEdit(): boolean {
    return this.auth.user()?.id === this.entry.authorId;
  }

  canShare(): boolean {
    return this.canEdit() && this.entry.kind !== 'knowledge';
  }

  shareLabel(): string | null {
    const scope = this.entry.share?.scope;
    return scope ? this.shareLabels[scope] : null;
  }

  canDelete(): boolean {
    const user = this.auth.user();
    return !!user && (user.role === 'admin' || user.id === this.entry.authorId);
  }

  past(): boolean {
    const stamp = this.entry.endsAt ?? this.entry.startsAt;
    return !!stamp && new Date(stamp).getTime() < Date.now();
  }

  when(): string | null {
    return this.entry.startsAt ?? this.entry.endsAt;
  }

  isImage(): boolean {
    return !!this.entry.fileMime?.startsWith('image/');
  }

  requestDelete(): void {
    if (!this.confirmingDelete) {
      this.confirmingDelete = true;
      return;
    }
    this.delete.emit(this.entry);
  }

  startEdit(): void {
    this.confirmingDelete = false;
    this.editForm.setValue({
      title: this.entry.title,
      body: this.entry.body ?? '',
      startsAt: toDatetimeLocal(this.entry.startsAt),
      endsAt: toDatetimeLocal(this.entry.endsAt),
    });
    this.editing = true;
  }

  cancelEdit(): void {
    this.editing = false;
  }

  save(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const raw = this.editForm.getRawValue();
    const timed = this.entry.kind === 'reminder' || this.entry.kind === 'session';
    this.entries.update(
      this.entry.id,
      {
        title: raw.title,
        body: raw.body,
        startsAt: timed ? (toIso(raw.startsAt) ?? null) : null,
        endsAt: this.entry.kind === 'session' ? (toIso(raw.endsAt) ?? null) : null,
      },
      () => {
        this.editing = false;
      },
    );
  }
}
