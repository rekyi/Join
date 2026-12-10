import {
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

export type OverlayVariant = 'contact' | 'plain';

@Component({
  host: {
    '[attr.title]': 'null',
    '[class.is-closing]': 'isClosing()',
    '(mousedown)': 'rememberBackdropPress($event)',
    '(click)': 'closeOnBackdropClick($event)',
    '(document:keydown.escape)': 'requestClose()',
    '(animationend)': 'finishClosing($event)',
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

  protected readonly isClosing = signal(false);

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
      this.requestClose();
    }
  }

  /** Starts the slide-out of the plain variant. Other variants close at once. */
  protected requestClose(): void {
    if (this.isClosing()) return;
    if (this.variant() !== 'plain') {
      this.closed.emit();
      return;
    }
    this.isClosing.set(true);
  }

  /**
   * Reports the overlay as closed once the backdrop has faded out.
   * @param event The animationend event.
   */
  protected finishClosing(event: AnimationEvent): void {
    if (this.isClosing() && event.target === event.currentTarget) this.closed.emit();
  }
}
