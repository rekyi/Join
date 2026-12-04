import { Component, computed, inject, signal } from '@angular/core';
import { ContactService } from '../../core/services/contact.service';
import { ContactDetail } from './components/contact-detail/contact-detail';
import { ContactList } from './components/contact-list/contact-list';

@Component({
  imports: [ContactDetail, ContactList],
  selector: 'app-contacts',
  styleUrl: './contacts.scss',
  templateUrl: './contacts.html',
})
export class Contacts {
  private readonly contactService = inject(ContactService);

  protected readonly contacts = this.contactService.contacts;

  protected readonly selectedId = signal<number | undefined>(undefined);

  protected readonly selectedContact = computed(() =>
    this.contacts().find((contact) => contact.id === this.selectedId()),
  );

  protected async deleteContact(id: number): Promise<void> {
    await this.contactService.deleteContact(id);
    this.selectedId.set(undefined);
  }
}
