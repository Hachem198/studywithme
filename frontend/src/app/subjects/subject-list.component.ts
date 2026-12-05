import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { SubjectCardComponent } from '../shared/subject-card/subject-card.component';
import { SubjectService } from './subject.service';

@Component({
  selector: 'app-subject-list',
  imports: [RouterLink, SubjectCardComponent],
  templateUrl: './subject-list.component.html',
  styleUrl: './subject-list.component.css',
})
export class SubjectListComponent {
  readonly auth = inject(AuthService);
  readonly subjectService = inject(SubjectService);

  constructor() {
    this.subjectService.load();
  }
}
