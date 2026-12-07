import { Component, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { Subtask } from '../../../../models/subtask.model';

@Component({
  imports: [],
  selector: 'app-subtask-list',
  styleUrl: './subtask-list.scss',
  templateUrl: './subtask-list.html',
})
export class SubtaskList {
  readonly control = input.required<FormControl<Subtask[]>>();
  protected readonly draft = signal('');
  /** The subtasks stored in the form control. */
  protected readonly subtasks = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: [] },
  );

  /**
   * Adds the subtask on Enter without submitting the task form.
   * @param event The keydown event.
   */
  protected handleEnter(event: Event): void {
    event.preventDefault();
    this.addSubtask();
  }

  /** Adds the typed text as a new subtask and clears the field. */
  protected addSubtask(): void {
    const title = this.draft().trim();
    if (!title) {
      return;
    }
    this.control().setValue([...this.control().value, { title, isDone: false }]);
    this.control().markAsDirty();
    this.clearDraft();
  }

  /** Clears the input field. */
  protected clearDraft(): void {
    this.draft.set('');
  }
}
