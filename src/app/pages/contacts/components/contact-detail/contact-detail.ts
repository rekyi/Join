import { Component, input } from '@angular/core';
import { Avatar } from '../../../../shared/components/avatar/avatar';
import { Contact } from '../../../../shared/models/contact.model';

@Component({
  imports: [Avatar],
  selector: 'app-contact-detail',
  styleUrl: './contact-detail.scss',
  templateUrl: './contact-detail.html',
})
export class ContactDetail {
  readonly contact = input.required<Contact>();
}
