import { Component, EventEmitter, HostListener, Input, OnInit, Output, inject, signal } from '@angular/core';
import { LucideX } from '@lucide/angular';

import { AuthService } from '../../core/auth.service';
import { DirectoryService } from '../../core/directory.service';
import { DirectoryUser, Entry, ShareScope } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { EntryService } from '../../entries/entry.service';
import { AvatarComponent } from '../avatar/avatar.component';

@Component({
  selector: 'app-share-dialog',
  imports: [LucideX, AvatarComponent],
  templateUrl: './share-dialog.component.html',
})
export class ShareDialogComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  readonly directory = inject(DirectoryService);
  readonly entries = inject(EntryService);

  @Input({ required: true }) entry!: Entry;
  @Output() closed = new EventEmitter<void>();

  readonly scope = signal<ShareScope>('user');
  readonly selected = signal<string[]>([]);
  readonly query = signal('');

  readonly scopes: { id: ShareScope; label: string }[] = [
    { id: 'user', label: 'Une personne' },
    { id: 'group', label: 'Un groupe' },
    { id: 'everyone', label: 'Tout le monde' },
  ];

  ngOnInit(): void {
    const share = this.entry.share;
    if (share) {
      this.scope.set(share.scope);
      this.selected.set(share.recipients.map((person) => person.id));
    }
    this.directory.load();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }

  onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  pickScope(scope: ShareScope): void {
    if (scope === this.scope()) {
      return;
    }
    this.scope.set(scope);
    this.selected.set([]);
  }

  people(): DirectoryUser[] {
    const q = this.query().trim().toLowerCase();
    const self = this.auth.user()?.id;
    return this.directory.users().filter((person) => {
      if (person.id === self) {
        return false;
      }
      return !q || person.name.toLowerCase().includes(q);
    });
  }

  isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  toggle(id: string): void {
    if (this.scope() === 'user') {
      this.selected.set(this.isSelected(id) ? [] : [id]);
      return;
    }
    const current = this.selected();
    this.selected.set(
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  canSave(): boolean {
    if (this.entries.saving()) {
      return false;
    }
    if (this.scope() === 'everyone') {
      return true;
    }
    if (this.scope() === 'user') {
      return this.selected().length === 1;
    }
    return this.selected().length >= 2;
  }

  save(): void {
    if (!this.canSave()) {
      return;
    }
    const scope = this.scope();
    const body =
      scope === 'everyone'
        ? { scope }
        : { scope, userIds: this.selected().map((id) => Number(id)) };
    this.entries.share(this.entry.id, body, (entry) => {
      if (!entry) {
        return;
      }
      this.toast.show('Partagé');
      this.closed.emit();
    });
  }

  stop(): void {
    if (this.entries.saving()) {
      return;
    }
    this.entries.unshare(this.entry.id, (ok) => {
      if (!ok) {
        return;
      }
      this.toast.show('Partage retiré');
      this.closed.emit();
    });
  }
}
