import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ToastService {
    readonly message = signal('');
    private timeoutId: ReturnType<typeof setTimeout> | null = null;

    showToast(text: string): void {
        if (this.timeoutId !== null) clearTimeout(this.timeoutId);

        this.message.set(text);
        this.timeoutId = setTimeout(() => {
            this.message.set('');
            this.timeoutId = null;
        }, 1500);
    }
}

