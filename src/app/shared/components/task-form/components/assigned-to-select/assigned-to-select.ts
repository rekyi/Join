import { Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { ContactService } from '../../../../../core/services/contact.service';
import { Avatar } from '../../../avatar/avatar';

@Component({
  imports: [Avatar],
  selector: 'app-assigned-to-select',
  styleUrl: './assigned-to-select.scss',
  templateUrl: './assigned-to-select.html',
})
export class AssignedToSelect {
  private readonly contactService = inject(ContactService);

  readonly control = input.required<FormControl<number[]>>();

  protected readonly isOpen = signal(false);

  protected readonly contacts = computed(() =>
    [...this.contactService.contacts()].sort((a, b) => a.name.localeCompare(b.name)),
  );

  private readonly selectedIds = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: [] },
  );

  protected toggleList(): void {
    this.isOpen.update((isOpen) => !isOpen);
  }

  protected isSelected(id: number): boolean {
    return this.selectedIds().includes(id);
  }

  protected toggleContact(id: number): void {
    const ids = this.selectedIds();
    const nextIds = ids.includes(id) ? ids.filter((selectedId) => selectedId !== id) : [...ids, id];
    this.control().setValue(nextIds);
    this.control().markAsDirty();
  }
}
