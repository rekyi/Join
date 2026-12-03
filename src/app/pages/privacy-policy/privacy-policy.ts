import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-privacy-policy',
  styleUrl: './privacy-policy.scss',
  templateUrl: './privacy-policy.html',
})
export class PrivacyPolicy {
  private readonly location = inject(Location);

  protected navigateBack(): void {
    this.location.back();
  }
}
