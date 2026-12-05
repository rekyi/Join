import { Component, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';

interface Subtask {
  id?: number;
  title: string;
  isDone: boolean;
}

@Component({
  imports: [],
  selector: 'app-subtask-list',
  styleUrl: './subtask-list.scss',
  templateUrl: './subtask-list.html',
})
export class SubtaskList {
  readonly control = input.required<FormControl<Subtask[]>>();
  protected readonly draft = signal('');
  protected readonly subtasks = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: [] },
  );

  protected handleEnter(event: Event): void {
    event.preventDefault();
    this.addSubtask();
  }

  protected addSubtask(): void {
    const title = this.draft().trim();
    if (!title) {
      return;
    }
    this.control().setValue([...this.control().value, { title, isDone: false }]);
    this.control().markAsDirty();
    this.clearDraft();
  }

  protected clearDraft(): void {
    this.draft.set('');
  }
}
