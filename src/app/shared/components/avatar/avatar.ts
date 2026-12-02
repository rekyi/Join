import { Component, computed, input } from '@angular/core';
import { AvatarSize } from '../../models/avatar.model';

@Component({
  host: {
    'aria-hidden': 'true',
    '[class]': 'size()',
    '[style.background-color]': 'color()',
  },
  imports: [],
  selector: 'app-avatar',
  styleUrl: './avatar.scss',
  templateUrl: './avatar.html',
})
export class Avatar {
  readonly name = input.required<string>();
  readonly color = input.required<string>();
  readonly size = input<AvatarSize>('medium');

  protected readonly initials = computed(() => {
    const [first = '', ...rest] = this.name().trim().split(/\s+/);
    return (first.charAt(0) + (rest.at(-1) ?? '').charAt(0)).toUpperCase();
  });
}
