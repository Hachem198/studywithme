import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { Entry, EntryKind } from '../core/models';
import { EntryService } from '../entries/entry.service';
import { EntryCardComponent } from '../shared/entry-card/entry-card.component';
import { EntryFormComponent } from '../shared/entry-form/entry-form.component';
import { SubjectService } from './subject.service';

interface EntrySection {
  kind: EntryKind;
  title: string;
  empty: string;
}

@Component({
  selector: 'app-subject-detail',
  imports: [RouterLink, EntryCardComponent, EntryFormComponent],
  templateUrl: './subject-detail.component.html',
  styleUrl: './subject-detail.component.css',
})
export class SubjectDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly auth = inject(AuthService);
  readonly subjectService = inject(SubjectService);
  readonly entryService = inject(EntryService);
  readonly entries = this.entryService.entries;

  readonly sections: EntrySection[] = [
    { kind: 'note', title: 'Mes notes', empty: 'Aucune note.' },
    { kind: 'file', title: 'Mes fichiers', empty: 'Aucun fichier.' },
    { kind: 'reminder', title: 'Mes rappels', empty: 'Aucun rappel.' },
    { kind: 'session', title: 'Mes séances', empty: 'Aucune séance.' },
  ];

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        return;
      }
      this.subjectService.loadOne(id);
      this.entryService.load(id);
    });
  }

  byKind(kind: EntryKind): Entry[] {
    return this.entries().filter((entry) => entry.kind === kind);
  }

  onCreated(entry: Entry): void {
    if (entry.subjectId !== this.subjectService.current()?.id) {
      this.entryService.load(entry.subjectId);
    }
  }

  removeEntry(entry: Entry): void {
    this.entryService.remove(entry.id);
  }

  removeSubject(): void {
    const id = this.subjectService.current()?.id;
    if (!id) {
      return;
    }
    this.subjectService.remove(id, () => {
      void this.router.navigate(['/subjects']);
    });
  }
}
