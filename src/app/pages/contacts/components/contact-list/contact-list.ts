import { Component, input } from '@angular/core';
import { Avatar } from '../../../../shared/components/avatar/avatar';
import { Contact } from '../../../../shared/models/contact.model';

@Component({
  imports: [Avatar],
  selector: 'app-contact-list',
  styleUrl: './contact-list.scss',
  templateUrl: './contact-list.html',
})
export class ContactList {
  readonly contacts = input.required<Contact[]>();
}
