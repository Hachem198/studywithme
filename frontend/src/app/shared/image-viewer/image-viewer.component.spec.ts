import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImageViewerComponent } from './image-viewer.component';

describe('ImageViewerComponent', () => {
  let fixture: ComponentFixture<ImageViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImageViewerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImageViewerComponent);
    fixture.componentRef.setInput('src', '/uploads/photo.png');
    fixture.componentRef.setInput('alt', 'Schéma');
    fixture.detectChanges();
  });

  it('emits closed when Escape is pressed', () => {
    const emitted: boolean[] = [];
    fixture.componentInstance.closed.subscribe(() => emitted.push(true));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(emitted).toEqual([true]);
  });
});
