import { Component, computed, input, output } from '@angular/core';
import { Avatar } from '../../../../shared/components/avatar/avatar';
import { Button } from '../../../../shared/components/button/button';
import { Contact } from '../../../../shared/models/contact.model';

@Component({
  imports: [Avatar, Button],
  selector: 'app-contact-list',
  styleUrl: './contact-list.scss',
  templateUrl: './contact-list.html',
})
export class ContactList {
  readonly contacts = input.required<Contact[]>();
  readonly selectedId = input<number>();
  readonly selected = output<number>();
  readonly addRequested = output<void>();

  protected readonly groups = computed(() => this.groupByInitial(this.contacts()));

  private groupByInitial(contacts: Contact[]): { letter: string; contacts: Contact[] }[] {
    const groups = new Map<string, Contact[]>();
    for (const contact of this.sortByName(contacts)) {
      const letter = contact.name.charAt(0).toUpperCase();
      groups.set(letter, [...(groups.get(letter) ?? []), contact]);
    }
    return [...groups].map(([letter, members]) => ({ letter, contacts: members }));
  }

  private sortByName(contacts: Contact[]): Contact[] {
    return [...contacts].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  }
}
