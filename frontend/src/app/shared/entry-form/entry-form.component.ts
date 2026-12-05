import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { toIso } from '../../core/dates';
import { Entry, EntryKind } from '../../core/models';
import { EntryService } from '../../entries/entry.service';

@Component({
  selector: 'app-entry-form',
  imports: [ReactiveFormsModule],
  templateUrl: './entry-form.component.html',
  styleUrl: './entry-form.component.css',
})
export class EntryFormComponent {
  private readonly entries = inject(EntryService);
  private readonly fb = inject(FormBuilder);

  @Input({ required: true }) subjectId!: string;
  @Input({ required: true }) kind!: EntryKind;
  @Output() created = new EventEmitter<Entry>();

  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  file: File | null = null;
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    body: [''],
    startsAt: [''],
    endsAt: [''],
  });

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
  }

  submit(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.kind === 'file' && !this.file) {
      this.error.set('Fichier requis.');
      return;
    }

    const raw = this.form.getRawValue();
    const timed = this.kind === 'reminder' || this.kind === 'session';
    this.entries.create(
      this.subjectId,
      {
        kind: this.kind,
        title: raw.title,
        body: raw.body || undefined,
        startsAt: timed ? toIso(raw.startsAt) : undefined,
        endsAt: this.kind === 'session' ? toIso(raw.endsAt) : undefined,
        file: this.file,
      },
      (entry) => {
        this.form.reset();
        this.file = null;
        if (this.fileInput) {
          this.fileInput.nativeElement.value = '';
        }
        this.created.emit(entry);
      },
    );
  }
}
