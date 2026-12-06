import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-form-error',
  styleUrl: './form-error.scss',
  templateUrl: './form-error.html',
})

export class FormError {
  readonly message = input('');
}
