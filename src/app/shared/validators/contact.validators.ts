import { AbstractControl, ValidationErrors } from '@angular/forms';

function getText(control: AbstractControl): string {
    return typeof control.value === 'string' ? control.value : '';
}

export function requiredTrimmed(control: AbstractControl): ValidationErrors | null {
    return getText(control).trim() ? null : { required: true };
}

export function fullNameValidator(control: AbstractControl): ValidationErrors | null {
    const name = getText(control).trim();

    // Let requiredTrimmed handle an empty value.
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

    if (!email) return null;

    const atIndex = email.indexOf('@');
    const hasOneAt = atIndex > 0 && atIndex === email.lastIndexOf('@');

    if (!hasOneAt || /\s/.test(email)) return { emailFormat: true };
    if (email.includes('..') || email.startsWith('.') || email.endsWith('.')) {
        return { emailFormat: true };
    }
    if (email.includes('.@') || email.includes('@.')) return { emailFormat: true };

    const domain = email.slice(atIndex + 1);
    const lastDotIndex = domain.lastIndexOf('.');

    if (lastDotIndex <= 0) return { emailFormat: true };

    const ending = domain.slice(lastDotIndex + 1);
    const endingHasTwoLetters = ending.length >= 2 && /^[a-zA-Z]+$/.test(ending);

    return endingHasTwoLetters ? null : { emailFormat: true };
}