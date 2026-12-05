import { Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { map, startWith, switchMap } from 'rxjs';

type TaskCategory = 'technical-task' | 'user-story';

interface CategoryOption {
  value: TaskCategory;
  label: string;
}

const CATEGORIES: readonly CategoryOption[] = [
  { value: 'technical-task', label: 'Technical Task' },
  { value: 'user-story', label: 'User Story' },
];

@Component({
  host: {
    '(document:click)': 'handleDocumentClick($event)',
  },
  imports: [],
  selector: 'app-category-select',
  styleUrl: './category-select.scss',
  templateUrl: './category-select.html',
})
export class CategorySelect {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly control = input.required<FormControl<TaskCategory | null>>();

  protected readonly categories = CATEGORIES;
  protected readonly isOpen = signal(false);

  private readonly controlState = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) =>
        control.events.pipe(
          startWith(null),
          map(() => ({ value: control.value, hasError: control.touched && control.invalid })),
        ),
      ),
    ),
    { initialValue: { value: null, hasError: false } },
  );

  protected readonly selectedValue = computed(() => this.controlState().value);
  protected readonly hasError = computed(() => this.controlState().hasError);

  protected readonly selectedLabel = computed(
    () => CATEGORIES.find((category) => category.value === this.selectedValue())?.label,
  );

  protected handleDocumentClick(event: MouseEvent): void {
    if (!this.isOpen() || this.elementRef.nativeElement.contains(event.target as Node)) {
      return;
    }
    this.closeList();
  }

  protected toggleList(): void {
    if (this.isOpen()) {
      this.closeList();
      return;
    }
    this.isOpen.set(true);
  }

  protected selectCategory(value: TaskCategory): void {
    this.control().setValue(value);
    this.control().markAsDirty();
    this.closeList();
  }

  private closeList(): void {
    this.isOpen.set(false);
    this.control().markAsTouched();
  }
}
