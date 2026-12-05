import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../../core/auth.service';
import { toDatetimeLocal, toIso } from '../../core/dates';
import { Entry } from '../../core/models';
import { EntryService } from '../../entries/entry.service';
import { KindLabelPipe } from '../kind-label.pipe';

@Component({
  selector: 'app-entry-card',
  imports: [DatePipe, ReactiveFormsModule, KindLabelPipe],
  templateUrl: './entry-card.component.html',
  styleUrl: './entry-card.component.css',
})
export class EntryCardComponent {
  private readonly auth = inject(AuthService);
  private readonly entries = inject(EntryService);
  private readonly fb = inject(FormBuilder);

  @Input({ required: true }) entry!: Entry;
  @Output() delete = new EventEmitter<Entry>();

  editing = false;
  readonly editForm = this.fb.nonNullable.group({
    title: ['', Validators.required],
    body: [''],
    startsAt: [''],
    endsAt: [''],
  });

  canEdit(): boolean {
    return this.auth.user()?.id === this.entry.authorId;
  }

  canDelete(): boolean {
    const user = this.auth.user();
    return !!user && (user.role === 'admin' || user.id === this.entry.authorId);
  }

  startEdit(): void {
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
