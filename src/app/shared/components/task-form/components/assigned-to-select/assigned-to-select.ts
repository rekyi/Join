import { Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { ContactService } from '../../../../../core/services/contact.service';
import { Avatar } from '../../../avatar/avatar';

const MAX_VISIBLE_AVATARS = 5;

@Component({
  host: {
    '(document:click)': 'handleDocumentClick($event)',
  },
  imports: [Avatar],
  selector: 'app-assigned-to-select',
  styleUrl: './assigned-to-select.scss',
  templateUrl: './assigned-to-select.html',
})
export class AssignedToSelect {
  private readonly contactService = inject(ContactService);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly control = input.required<FormControl<number[]>>();

  protected readonly isOpen = signal(false);
  protected readonly searchTerm = signal('');

  private readonly sortedContacts = computed(() =>
    [...this.contactService.contacts()].sort((a, b) => a.name.localeCompare(b.name)),
  );

  protected readonly filteredContacts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.sortedContacts().filter((contact) => this.matchesSearch(contact.name, term));
  });

  private readonly selectedIds = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: [] },
  );

  private readonly selectedContacts = computed(() =>
    this.sortedContacts().filter((contact) => this.selectedIds().includes(contact.id)),
  );

  protected readonly visibleContacts = computed(() =>
    this.selectedContacts().slice(0, MAX_VISIBLE_AVATARS),
  );

  protected readonly hiddenCount = computed(() =>
    Math.max(this.selectedContacts().length - MAX_VISIBLE_AVATARS, 0),
  );

  protected handleDocumentClick(event: MouseEvent): void {
    if (!this.isOpen() || this.elementRef.nativeElement.contains(event.target as Node)) {
      return;
    }
    this.closeList();
  }

  protected openList(): void {
    this.isOpen.set(true);
  }

  protected toggleList(): void {
    if (this.isOpen()) {
      this.closeList();
      return;
    }
    this.openList();
  }

  protected handleSearch(term: string): void {
    this.searchTerm.set(term);
    this.openList();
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

  private closeList(): void {
    this.isOpen.set(false);
    this.searchTerm.set('');
  }

  private matchesSearch(name: string, term: string): boolean {
    const lowerName = name.toLowerCase();
    return lowerName.startsWith(term) || lowerName.includes(` ${term}`);
  }
}
