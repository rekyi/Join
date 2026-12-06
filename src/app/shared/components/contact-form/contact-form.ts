import { Component, signal } from '@angular/core';
import { FormError } from '../form-error/form-error';


@Component({
  imports: [FormError],
  selector: 'app-contact-form',
  styleUrl: './contact-form.scss',
  templateUrl: './contact-form.html',
})

export class ContactForm {
  protected readonly emailError = signal('');  
}
