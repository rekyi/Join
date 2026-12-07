import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ContactService } from '../../../core/services/contact.service';
import { Contact } from '../../models/contact.model';
import {
  contactEmailValidator,
  contactPhoneValidator,
  fullNameValidator,
  requiredTrimmed,
} from '../../validators/contact.validators';
import { Avatar } from '../avatar/avatar';
import { Button } from '../button/button';
import { FormError } from '../form-error/form-error';
import { ERROR_MESSAGES } from './contact-form.data';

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
  protected readonly submitted = signal(false);

  protected readonly form = this.formBuilder.group(
    {
      name: ['', [requiredTrimmed, fullNameValidator]],
      email: ['', [requiredTrimmed, contactEmailValidator]],
      phone: ['', [requiredTrimmed, contactPhoneValidator]],
    },
    { updateOn: 'blur' },
  );

  private readonly resetFormWhenContactChanges = effect(() => {
    const contact = this.contact();

    this.form.reset({
      name: contact?.name ?? '',
      email: contact?.email ?? '',
      phone: contact?.phone ?? '',
    });

    this.submitted.set(false);
  });

  protected fieldError(field: 'name' | 'email' | 'phone'): string {
    const control = this.form.controls[field];
    const isErrorVisible = this.submitted() || control.touched;
    const [errorKey] = Object.keys(control.errors ?? {});

    return isErrorVisible && errorKey ? ERROR_MESSAGES[errorKey] : '';
  }

  protected async save(): Promise<void> {
    this.submitted.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const savedContact = await this.saveContact();

    if (savedContact) {
      this.saved.emit(savedContact);
    }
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
