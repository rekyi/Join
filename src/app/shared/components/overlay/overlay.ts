import { Component, input, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-overlay',
  styleUrl: './overlay.scss',
  templateUrl: './overlay.html',
})
export class Overlay {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly closed = output<void>();
}

