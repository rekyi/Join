import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-legal-notice',
  styleUrl: './legal-notice.scss',
  templateUrl: './legal-notice.html',
})
export class LegalNotice {
  private readonly location = inject(Location);

  protected navigateBack(): void {
    this.location.back();
  }
}
