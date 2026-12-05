import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-frame',
  template: `
    <div class="auth-split">
      <section class="auth-split__form">
        <ng-content />
      </section>
      <aside class="auth-split__art" aria-hidden="true">
        <img src="illustrations/study.svg" alt="" />
      </aside>
    </div>
  `,
})
export class AuthFrameComponent {}
