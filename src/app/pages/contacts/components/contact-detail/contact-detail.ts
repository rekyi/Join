import { Component, input, output, signal } from '@angular/core';
import { Avatar } from '../../../../shared/components/avatar/avatar';
import { Contact } from '../../../../shared/models/contact.model';

@Component({
  host: {
    '(document:click)': 'closeMenu()',
    '(document:keydown.escape)': 'closeMenu()',
  },
  imports: [Avatar],
  selector: 'app-contact-detail',
  styleUrl: './contact-detail.scss',
  templateUrl: './contact-detail.html',
})
export class ContactDetail {
  readonly contact = input.required<Contact>();
  readonly editRequested = output<void>();
  readonly deleteRequested = output<void>();

  protected readonly isMenuOpen = signal(false);

  /**
   * Opens or closes the mobile options menu.
   * @param event The click event, stopped so that the document click does not close the menu again.
   */
  protected toggleMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isMenuOpen.update((isOpen) => !isOpen);
  }

  /** Closes the mobile options menu. */
  protected closeMenu(): void {
    this.isMenuOpen.set(false);
  }
}
