import { Component, OnDestroy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ToastService } from '../core/toast.service';
import { SubjectService } from './subject.service';

const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const COVER_LIMIT = 5 * 1024 * 1024;

@Component({
  selector: 'app-subject-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './subject-form.component.html',
  styleUrl: './subject-form.component.css',
})
export class SubjectFormComponent implements OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly subjectService = inject(SubjectService);
  subjectId: string | null = null;
  coverFile: File | null = null;
  coverPreview: string | null = null;
  private existingCover: string | null = null;
  private blobUrl: string | null = null;

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('id');
      this.subjectId = id;
      this.clearCover();
      if (!id) {
        this.form.reset();
        this.existingCover = null;
        this.coverPreview = null;
        return;
      }
      this.subjectService.loadOne(id, (subject) => {
        if (this.subjectId !== id) {
          return;
        }
        this.form.setValue({ title: subject.title, description: subject.description });
        this.existingCover = subject.coverPath;
        if (!this.coverFile) {
          this.coverPreview = subject.coverPath;
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.revokeBlob();
  }

  onCover(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.setCover(input.files?.[0] ?? null);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.setCover(event.dataTransfer?.files?.[0] ?? null);
  }

  clearCover(): void {
    this.revokeBlob();
    this.coverFile = null;
    this.coverPreview = this.existingCover;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const body = this.form.getRawValue();
    const done = (subject: { id: string }) => {
      this.toast.show(this.subjectId ? 'Matière mise à jour' : 'Matière créée');
      void this.router.navigate(['/subjects', subject.id]);
    };
    if (this.subjectId) {
      this.subjectService.update(this.subjectId, body, this.coverFile, done);
      return;
    }
    this.subjectService.create(body, this.coverFile, done);
  }

  private setCover(file: File | null): void {
    if (!file) {
      return;
    }
    if (!COVER_TYPES.includes(file.type) || file.size > COVER_LIMIT) {
      console.error('[subjects] cover rejected', file.type, file.size);
      this.subjectService.error.set('Image jpeg, png ou webp, 5 Mo maximum.');
      return;
    }
    this.revokeBlob();
    this.coverFile = file;
    this.blobUrl = URL.createObjectURL(file);
    this.coverPreview = this.blobUrl;
    console.info('[subjects] cover selected');
  }

  private revokeBlob(): void {
    if (this.blobUrl) {
      URL.revokeObjectURL(this.blobUrl);
      this.blobUrl = null;
    }
  }
}
