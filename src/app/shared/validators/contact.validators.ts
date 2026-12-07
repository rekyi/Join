import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const EMAIL_PATTERN = /^[^\s@.]+(\.[^\s@.]+)*@([^\s@.]+\.)+[a-z]{2,}$/i;

function getText(control: AbstractControl): string {
  return typeof control.value === 'string' ? control.value : '';
}

export function requiredTrimmed(control: AbstractControl): ValidationErrors | null {
  return getText(control).trim() ? null : { required: true };
}

export function fullNameValidator(control: AbstractControl): ValidationErrors | null {
  const name = getText(control).trim();

  if (!name) return null;

  const words = name.split(/\s+/);
  const hasNumber = /\d/.test(name);

  return words.length >= 2 && !hasNumber ? null : { nameFormat: true };
}

export function contactPhoneValidator(control: AbstractControl): ValidationErrors | null {
  const phone = getText(control);

  if (!phone) return null;

  const digits = phone.startsWith('+') ? phone.slice(1) : phone;
  return /^\d+$/.test(digits) ? null : { phoneFormat: true };
}

export function contactEmailValidator(control: AbstractControl): ValidationErrors | null {
  const email = getText(control);

  return !email || EMAIL_PATTERN.test(email) ? null : { emailFormat: true };
}

export function uniqueEmailValidator(getTakenEmails: () => string[]): ValidatorFn {
  return (control) => {
    const email = getText(control).trim().toLowerCase();

    return getTakenEmails().includes(email) ? { emailTaken: true } : null;
  };
}
