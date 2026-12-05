import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Subject } from '../core/models';
import { SubjectService } from './subject.service';

describe('SubjectService', () => {
  const subjects: Subject[] = [
    {
      id: 's1',
      title: 'Maths',
      description: 'Algèbre',
      coverPath: null,
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ];

  it('updates the subjects signal after load', () => {
    const http = {
      get: vi.fn().mockReturnValue(of({ success: true, data: subjects })),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: http }],
    });

    const service = TestBed.inject(SubjectService);
    service.load();

    expect(http.get).toHaveBeenCalledWith('/api/subjects');
    expect(service.subjects()).toEqual(subjects);
  });
});
