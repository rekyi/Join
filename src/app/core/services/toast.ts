import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  readonly message = signal('');
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  /**
   * Shows a toast message for 1.5 seconds and replaces a message that is still visible.
   * @param text The message to show.
   */
  showToast(text: string): void {
    if (this.timeoutId !== null) clearTimeout(this.timeoutId);

    this.message.set(text);
    this.timeoutId = setTimeout(() => {
      this.message.set('');
      this.timeoutId = null;
    }, 1500);
  }
}
