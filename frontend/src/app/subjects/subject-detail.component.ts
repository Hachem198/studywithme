import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideBell,
  LucideCalendar,
  LucideFileText,
  LucideImage,
  LucideMessageSquare,
  LucidePencil,
  LucidePlus,
  LucideShare2,
  LucideTrash,
} from '@lucide/angular';

import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { Entry, EntryKind } from '../core/models';
import { EntryService } from '../entries/entry.service';
import { coverGradient, initials } from '../shared/cover';
import { EmptyStateComponent } from '../shared/empty-state/empty-state.component';
import { EntryCardComponent } from '../shared/entry-card/entry-card.component';
import { EntryFormComponent } from '../shared/entry-form/entry-form.component';
import { ImageViewerComponent } from '../shared/image-viewer/image-viewer.component';
import { ShareDialogComponent } from '../shared/share-dialog/share-dialog.component';
import { SubjectService } from './subject.service';

interface EntrySection {
  kind: EntryKind;
  title: string;
  empty: string;
  add: string;
}

const CREATED: Record<EntryKind, string> = {
  note: 'Note ajoutée',
  file: 'Fichier ajouté',
  reminder: 'Rappel ajouté',
  session: 'Séance ajoutée',
  knowledge: 'Message publié',
};

@Component({
  selector: 'app-subject-detail',
  imports: [
    RouterLink,
    NgTemplateOutlet,
    EntryCardComponent,
    EntryFormComponent,
    EmptyStateComponent,
    ImageViewerComponent,
    ShareDialogComponent,
    LucideFileText,
    LucideImage,
    LucideBell,
    LucideCalendar,
    LucideMessageSquare,
    LucideShare2,
    LucidePlus,
    LucidePencil,
    LucideTrash,
  ],
  templateUrl: './subject-detail.component.html',
  styleUrl: './subject-detail.component.css',
})
export class SubjectDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly auth = inject(AuthService);
  readonly subjectService = inject(SubjectService);
  readonly entryService = inject(EntryService);
  readonly entries = this.entryService.entries;

  readonly activeTab = signal<EntryKind | 'shared'>('note');
  readonly composerOpen = signal(false);
  readonly viewer = signal<Entry | null>(null);
  readonly shareTarget = signal<Entry | null>(null);
  readonly confirmingSubject = signal(false);

  readonly sections: EntrySection[] = [
    { kind: 'note', title: 'Notes', empty: 'Aucune note.', add: 'Ajouter une note' },
    { kind: 'file', title: 'Fichiers', empty: 'Aucun fichier.', add: 'Ajouter un fichier' },
    { kind: 'reminder', title: 'Rappels', empty: 'Aucun rappel.', add: 'Ajouter un rappel' },
    { kind: 'session', title: 'Séances', empty: 'Aucune séance.', add: 'Planifier une séance' },
    {
      kind: 'knowledge',
      title: 'Tableau de classe',
      empty: 'Aucun partage.',
      add: 'Publier',
    },
  ];

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        return;
      }
      this.activeTab.set('note');
      this.composerOpen.set(false);
      this.viewer.set(null);
      this.shareTarget.set(null);
      this.subjectService.loadOne(id);
      this.entryService.load(id);
    });
  }

  section(): EntrySection {
    return this.sections.find((item) => item.kind === this.activeTab()) ?? this.sections[0];
  }

  byKind(kind: EntryKind): Entry[] {
    return this.entries().filter((entry) => entry.kind === kind);
  }

  selectTab(kind: EntryKind | 'shared'): void {
    this.activeTab.set(kind);
    this.composerOpen.set(false);
  }

  openShare(entry: Entry): void {
    this.shareTarget.set(entry);
  }

  count(kind: EntryKind): number {
    return this.byKind(kind).length;
  }

  nextId(kind: EntryKind): string | null {
    const upcoming = this.byKind(kind)
      .filter((entry) => entry.startsAt && new Date(entry.startsAt).getTime() >= Date.now())
      .sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? ''));
    return upcoming[0]?.id ?? null;
  }

  onCreated(entry: Entry): void {
    this.composerOpen.set(false);
    this.toast.show(CREATED[entry.kind]);
    if (entry.subjectId !== this.subjectService.current()?.id) {
      this.entryService.load(entry.subjectId);
    }
  }

  removeEntry(entry: Entry): void {
    this.entryService.remove(entry.id, () => this.toast.show('Supprimé'));
  }

  removeSubject(): void {
    if (!this.confirmingSubject()) {
      this.confirmingSubject.set(true);
      return;
    }
    const id = this.subjectService.current()?.id;
    if (!id) {
      return;
    }
    this.subjectService.remove(id, () => {
      this.toast.show('Matière supprimée');
      void this.router.navigate(['/subjects']);
    });
  }

  letters(title: string): string {
    return initials(title);
  }

  background(id: string): string {
    return coverGradient(id);
  }
}
