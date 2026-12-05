import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Subject } from '../../core/models';
import { coverGradient, initials } from '../cover';

@Component({
  selector: 'app-subject-card',
  imports: [RouterLink],
  templateUrl: './subject-card.component.html',
  styleUrl: './subject-card.component.css',
})
export class SubjectCardComponent {
  @Input({ required: true }) subject!: Subject;

  letters(): string {
    return initials(this.subject.title);
  }

  background(): string {
    return coverGradient(this.subject.id);
  }
}
