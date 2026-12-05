import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty',
  template: `
    <div class="empty">
      <ng-content />
      <p>{{ message }}</p>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input({ required: true }) message = '';
}
