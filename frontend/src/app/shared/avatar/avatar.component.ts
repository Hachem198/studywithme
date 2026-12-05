import { Component, Input } from '@angular/core';

import { initials } from '../cover';

const COLORS = ['#730394', '#481a54', '#9b5ac9', '#5c3d66'];

@Component({
  selector: 'app-avatar',
  template: `<span class="avatar" [style.background]="color()">{{ letters() }}</span>`,
})
export class AvatarComponent {
  @Input({ required: true }) name = '';

  letters(): string {
    return initials(this.name);
  }

  color(): string {
    let hash = 0;
    for (const char of this.name) {
      hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    }
    return COLORS[hash % COLORS.length];
  }
}
