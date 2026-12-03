import { Component, input } from '@angular/core';

/** Visual style of the shared button. */
export type ButtonVariant = 'primary' | 'secondary';

@Component({
  host: {
    '[class.button-primary]': "variant() === 'primary'",
    '[class.button-secondary]': "variant() === 'secondary'",
  },
  selector: 'button[appButton]',
  styleUrl: './button.scss',
  templateUrl: './button.html',
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
}
