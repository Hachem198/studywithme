import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthService } from '../../core/auth.service';
import { Entry } from '../../core/models';
import { EntryService } from '../../entries/entry.service';
import { EntryCardComponent } from './entry-card.component';

describe('EntryCardComponent', () => {
  const entry: Entry = {
    id: 'e1',
    subjectId: 's1',
    authorId: 'u1',
    authorName: 'Ada',
    kind: 'note',
    title: 'Résumé du cours',
    body: 'Chapitre 1',
    filePath: null,
    fileMime: null,
    startsAt: null,
    endsAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    share: null,
  };

  let fixture: ComponentFixture<EntryCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntryCardComponent],
      providers: [
        {
          provide: AuthService,
          useValue: {
            user: signal({ id: 'u1', name: 'Ada', email: 'ada@example.com', role: 'user' }),
          },
        },
        { provide: EntryService, useValue: { update: vi.fn(), error: signal(null) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EntryCardComponent);
    fixture.componentRef.setInput('entry', entry);
    fixture.detectChanges();
  });

  it('renders the entry title from the input', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.entry-card__title')?.textContent).toContain('Résumé du cours');
  });

  it('emits the entry when delete is confirmed', () => {
    const emitted: Entry[] = [];
    fixture.componentInstance.delete.subscribe((value) => emitted.push(value));

    const button = fixture.nativeElement.querySelector('.entry-card__delete') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    expect(emitted).toEqual([]);
    const again = fixture.nativeElement.querySelector('.entry-card__delete') as HTMLButtonElement;
    again.click();

    expect(emitted).toEqual([entry]);
  });
});
