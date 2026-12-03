import { Component, input, signal } from '@angular/core';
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

  protected readonly isMenuOpen = signal(false);

  protected toggleMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isMenuOpen.update((isOpen) => !isOpen);
  }

  protected closeMenu(): void {
    this.isMenuOpen.set(false);
  }
}
