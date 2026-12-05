import { Pipe, PipeTransform } from '@angular/core';

import { EntryKind } from '../core/models';

const LABELS: Record<EntryKind, string> = {
  note: 'Note',
  file: 'Fichier',
  reminder: 'Rappel',
  session: 'Séance',
  knowledge: 'Partage',
};

@Pipe({ name: 'kindLabel' })
export class KindLabelPipe implements PipeTransform {
  transform(kind: EntryKind | null | undefined): string {
    if (!kind) {
      return '';
    }
    return LABELS[kind];
  }
}
