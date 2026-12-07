import { Component, effect, inject, input, output, signal, untracked } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ContactService } from '../../../core/services/contact.service';
import { Contact } from '../../models/contact.model';
import {
  contactEmailValidator,
  contactPhoneValidator,
  fullNameValidator,
  requiredTrimmed,
  uniqueEmailValidator,
} from '../../validators/contact.validators';
import { Avatar } from '../avatar/avatar';
import { Button } from '../button/button';
import { FormError } from '../form-error/form-error';
import { ERROR_MESSAGES, NO_ERRORS } from './contact-form.data';

@Component({
  imports: [ReactiveFormsModule, Avatar, Button, FormError],
  selector: 'app-contact-form',
  styleUrl: './contact-form.scss',
  templateUrl: './contact-form.html',
})
export class ContactForm {
  private readonly contactService = inject(ContactService);
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  readonly contact = input<Contact>();
  readonly saved = output<Contact>();
  readonly deleted = output<void>();
  readonly closed = output<void>();

  protected readonly isSaving = this.contactService.isSaving;
  protected readonly errors = signal(NO_ERRORS);

  protected readonly form = this.formBuilder.group({
    name: ['', [requiredTrimmed, fullNameValidator]],
    email: [
      '',
      [
        requiredTrimmed,
        contactEmailValidator,
        uniqueEmailValidator(() => untracked(() => this.getTakenEmails())),
      ],
    ],
    phone: ['', [requiredTrimmed, contactPhoneValidator]],
  });

  private readonly resetFormWhenContactChanges = effect(() => {
    const contact = this.contact();

    this.form.reset({
      name: contact?.name ?? '',
      email: contact?.email ?? '',
      phone: contact?.phone ?? '',
    });

    this.errors.set(NO_ERRORS);
  });

  protected updateError(field: 'name' | 'email' | 'phone'): void {
    const [errorKey] = Object.keys(this.form.controls[field].errors ?? {});
    const message = errorKey ? ERROR_MESSAGES[errorKey] : '';

    this.errors.update((errors) => ({ ...errors, [field]: message }));
  }

  protected async save(): Promise<void> {
    if (this.form.invalid) {
      return;
    }

    this.errors.set(NO_ERRORS);
    const savedContact = await this.saveContact();

    if (savedContact) {
      this.saved.emit(savedContact);
    }
  }

  private getTakenEmails(): string[] {
    const currentId = this.contact()?.id;

    return this.contactService
      .contacts()
      .filter((contact) => contact.id !== currentId)
      .map((contact) => contact.email.toLowerCase());
  }

  private saveContact(): Promise<Contact | null> {
    const values = this.form.getRawValue();
    const currentContact = this.contact();

    return currentContact
      ? this.contactService.updateContact(currentContact.id, values)
      : this.contactService.createContact(values);
  }

  protected async delete(): Promise<void> {
    const currentContact = this.contact();

    if (!currentContact) {
      return;
    }

    const wasDeleted = await this.contactService.deleteContact(currentContact.id);

    if (wasDeleted) {
      this.deleted.emit();
    }
  }
}
