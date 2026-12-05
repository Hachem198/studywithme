import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { SubjectService } from './subject.service';

@Component({
  selector: 'app-subject-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './subject-form.component.html',
  styleUrl: './subject-form.component.css',
})
export class SubjectFormComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly subjectService = inject(SubjectService);
  subjectId: string | null = null;

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('id');
      this.subjectId = id;
      if (!id) {
        this.form.reset();
        return;
      }
      this.subjectService.loadOne(id, (subject) => {
        if (this.subjectId !== id) {
          return;
        }
        this.form.setValue({ title: subject.title, description: subject.description });
      });
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const body = this.form.getRawValue();
    const done = (subject: { id: string }) => {
      void this.router.navigate(['/subjects', subject.id]);
    };
    if (this.subjectId) {
      this.subjectService.update(this.subjectId, body, done);
      return;
    }
    this.subjectService.create(body, done);
  }
}
