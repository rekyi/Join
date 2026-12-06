import { Component, computed, inject, signal } from '@angular/core';
import { ContactService } from '../../core/services/contact.service';
import { ContactForm } from '../../shared/components/contact-form/contact-form';
import { Overlay } from '../../shared/components/overlay/overlay';
import { Contact } from '../../shared/models/contact.model';
import { ContactDetail } from './components/contact-detail/contact-detail';
import { ContactList } from './components/contact-list/contact-list';

@Component({
  imports: [ContactDetail, ContactForm, ContactList, Overlay],
  selector: 'app-contacts',
  styleUrl: './contacts.scss',
  templateUrl: './contacts.html',
})
export class Contacts {
  private readonly contactService = inject(ContactService);

  protected readonly contacts = this.contactService.contacts;

  protected readonly selectedId = signal<number | undefined>(undefined);

  protected readonly isOverlayOpen = signal(false);

  protected readonly editedContact = signal<Contact | undefined>(undefined);

  protected readonly selectedContact = computed(() =>
    this.contacts().find((contact) => contact.id === this.selectedId()),
  );

  protected readonly overlayTitle = computed(() =>
    this.editedContact() ? 'Edit contact' : 'Add contact',
  );

  protected openAddOverlay(): void {
    this.editedContact.set(undefined);
    this.isOverlayOpen.set(true);
  }

  protected openEditOverlay(contact: Contact): void {
    this.editedContact.set(contact);
    this.isOverlayOpen.set(true);
  }

  protected handleSaved(contact: Contact): void {
    this.selectedId.set(contact.id);
    this.isOverlayOpen.set(false);
  }

  protected async deleteContact(id: number): Promise<void> {
    const wasDeleted = await this.contactService.deleteContact(id);

    if (wasDeleted && this.selectedId() === id) {
      this.selectedId.set(undefined);
    }
  }
}
