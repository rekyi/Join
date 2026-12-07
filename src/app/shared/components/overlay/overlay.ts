import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';

export type OverlayVariant = 'contact' | 'plain';

@Component({
  host: {
    '[attr.title]': 'null',
    '(mousedown)': 'rememberBackdropPress($event)',
    '(click)': 'closeOnBackdropClick($event)',
    '(document:keydown.escape)': 'closed.emit()',
  },
  imports: [],
  selector: 'app-overlay',
  styleUrl: './overlay.scss',
  templateUrl: './overlay.html',
})
export class Overlay {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly variant = input<OverlayVariant>('contact');
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLElement>>('dialog');
  private wasPressedOnBackdrop = false;

  /** Moves the focus into the dialog after it is rendered. */
  constructor() {
    afterNextRender(() => this.dialog().nativeElement.focus({ preventScroll: true }));
  }

  /**
   * Remembers whether the mouse was pressed on the backdrop.
   * Dragging out of the dialog therefore does not close it.
   * @param event The mousedown event.
   */
  protected rememberBackdropPress(event: MouseEvent): void {
    this.wasPressedOnBackdrop = event.target === event.currentTarget;
  }

  /**
   * Closes the overlay when the click started and ended on the backdrop.
   * @param event The click event.
   */
  protected closeOnBackdropClick(event: MouseEvent): void {
    if (this.wasPressedOnBackdrop && event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
