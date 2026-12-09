import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { Subtask } from '../../models/subtask.model';
import { Task, TaskCategory, TaskPriority, TaskStatus } from '../../models/task.model';
import { requiredTrimmed } from '../../validators/contact.validators';
import {
  dueDateFormatValidator,
  notPastDateValidator,
  parseDueDate,
  toIsoDate,
} from '../../validators/task.validators';
import { Button } from '../button/button';
import { FormError } from '../form-error/form-error';
import { AssignedToSelect } from './components/assigned-to-select/assigned-to-select';
import { CategorySelect } from './components/category-select/category-select';
import { PrioritySelect } from './components/priority-select/priority-select';
import { SubtaskList } from './components/subtask-list/subtask-list';
import { NO_TASK_ERRORS, TASK_ERROR_MESSAGES, TaskErrorField } from './task-form.data';

@Component({
  imports: [
    ReactiveFormsModule,
    Button,
    FormError,
    AssignedToSelect,
    CategorySelect,
    PrioritySelect,
    SubtaskList,
  ],
  selector: 'app-task-form',
  styleUrl: './task-form.scss',
  templateUrl: './task-form.html',
})
export class TaskForm {
  readonly status = input<TaskStatus>('todo');
  readonly isOverlay = input(false);
  readonly saved = output<void>();
  readonly closed = output<void>();

  private readonly formBuilder = inject(FormBuilder).nonNullable;
  private readonly taskService = inject(TaskService);

  protected readonly isSaving = this.taskService.isSaving;

  protected readonly errors = signal(NO_TASK_ERRORS);
  protected readonly today = toIsoDate(new Date());

  protected readonly form = this.formBuilder.group({
    title: ['', [requiredTrimmed]],
    description: [''],
    dueDate: ['', [requiredTrimmed, dueDateFormatValidator, notPastDateValidator]],
    priority: ['medium' as TaskPriority],
    category: this.formBuilder.control<TaskCategory | null>(null, Validators.required),
    assignedTo: [[] as number[]],
    subtasks: [[] as Subtask[]],
  });

  /**
   * Updates the error message of a field. Runs on blur, so new messages never appear while typing.
   * @param field The name of the form field.
   */
  protected updateError(field: TaskErrorField): void {
    const [errorKey] = Object.keys(this.form.controls[field].errors ?? {});
    const message = errorKey ? TASK_ERROR_MESSAGES[errorKey] : '';
    this.errors.update((errors) => ({ ...errors, [field]: message }));
  }

  /**
   * Removes the error message of a field as soon as the field is valid.
   * @param field The name of the form field.
   */
  protected clearError(field: TaskErrorField): void {
    if (this.form.controls[field].valid) this.updateError(field);
  }

  /**
   * Writes the date chosen in the calendar into the due date field.
   * @param isoDate The chosen date as yyyy-mm-dd.
   */
  protected applyPickedDate(isoDate: string): void {
    if (!isoDate) return;
    const [year, month, day] = isoDate.split('-');
    this.form.controls.dueDate.setValue(`${day}/${month}/${year}`);
    this.updateError('dueDate');
  }

  /**
   * Resets all fields to their start values and removes all error messages.
   */
  protected clearForm(): void {
    this.form.reset();
    this.errors.set(NO_TASK_ERRORS);
  }

  /**
   * Saves the task and reports it to the parent when it worked.
   */
  protected async submitForm(): Promise<void> {
    if (this.form.invalid || this.isSaving()) return;
    const createdTask = await this.taskService.createTask(this.buildTask());
    if (!createdTask) return;
    this.clearForm();
    this.saved.emit();
  }

  /**
   * Builds a new task from the form values.
   * @returns The task without an id.
   */
  private buildTask(): Omit<Task, 'id'> {
    const values = this.form.getRawValue();
    const dueDate = parseDueDate(values.dueDate) as Date;
    return {
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: toIsoDate(dueDate),
      category: values.category as TaskCategory,
      status: this.status(),
    };
  }
}
