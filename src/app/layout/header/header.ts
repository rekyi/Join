import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  host: {
    '(document:click)': 'closeOnOutsideClick($event)',
    '(document:keydown.escape)': 'handleEscape()',
  },
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  readonly isMenuOpen = signal(false);

  /** Opens or closes the user menu. */
  toggleMenu(): void {
    this.isMenuOpen.update((isOpen) => !isOpen);
  }

  /** Closes the user menu. */
  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  /** Closes the open user menu and moves the focus back to the initials button. */
  handleEscape(): void {
    if (!this.isMenuOpen()) return;
    this.closeMenu();
    this.menuButton().nativeElement.focus();
  }

  /**
   * Closes the user menu when the click target lies outside the header.
   * @param event The document click event.
   */
  closeOnOutsideClick(event: MouseEvent): void {
    const isInsideHeader = this.hostElement.nativeElement.contains(event.target as Node);
    if (!isInsideHeader) this.closeMenu();
  }
}
