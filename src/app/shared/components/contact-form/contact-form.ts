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

    if (!this.submitted() && !control.touched) {
      return '';
    }

    if (control.hasError('required')) {
      return 'This field is required.';
    }

    if (control.hasError('nameFormat')) {
      return 'Enter first and last name without numbers.';
    }

    if (control.hasError('emailFormat')) {
      return 'Enter a valid email address.';
    }

    if (control.hasError('phoneFormat')) {
      return 'Use digits, with an optional + at the beginning.';
    }

    return '';
  }

  protected async save(): Promise<void> {
    this.submitted.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const currentContact = this.contact();

    const result = currentContact
      ? await this.contactService.updateContact(currentContact.id, values)
      : await this.contactService.createContact(values);

    if (result) {
      this.saved.emit(result);
    }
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
