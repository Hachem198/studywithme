import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { LucideX } from '@lucide/angular';

@Component({
  selector: 'app-image-viewer',
  imports: [LucideX],
  templateUrl: './image-viewer.component.html',
})
export class ImageViewerComponent {
  @Input({ required: true }) src!: string;
  @Input() alt = '';
  @Output() closed = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
