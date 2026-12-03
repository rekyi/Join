import { Component, computed, signal } from '@angular/core';
import { AVATAR_COLORS } from '../../shared/models/contact-colors.data';
import { Contact } from '../../shared/models/contact.model';
import { ContactDetail } from './components/contact-detail/contact-detail';
import { ContactList } from './components/contact-list/contact-list';

@Component({
  imports: [ContactDetail, ContactList],
  selector: 'app-contacts',
  styleUrl: './contacts.scss',
  templateUrl: './contacts.html',
})
export class Contacts {
  protected readonly contacts = signal<Contact[]>([
    {
      id: '1',
      name: 'Benedikt Ziegler',
      email: 'benedikt@gmail.com',
      phone: '+4915224417803',
      color: AVATAR_COLORS[2],
    },
    {
      id: '2',
      name: 'Anton Mayer',
      email: 'antonm@gmail.com',
      phone: '+4915111234567',
      color: AVATAR_COLORS[0],
    },
    {
      id: '3',
      name: 'David Eisenberg',
      email: 'davidberg@gmail.com',
      phone: '+4915779020114',
      color: AVATAR_COLORS[8],
    },
    {
      id: '4',
      name: 'Anja Schulz',
      email: 'schulz@hotmail.com',
      phone: '+4916093381256',
      color: AVATAR_COLORS[3],
    },
  ]);

  protected readonly selectedId = signal<string | undefined>(undefined);

  protected readonly selectedContact = computed(() =>
    this.contacts().find((contact) => contact.id === this.selectedId()),
  );
}
