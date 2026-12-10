import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { Subtask } from '../../models/subtask.model';
import { Task, TaskCategory, TaskPriority, TaskStatus } from '../../models/task.model';
import { requiredTrimmed } from '../../validators/contact.validators';
import {
  dueDateFormatValidator,
  notPastDateValidator,
  parseDueDate,
  toDisplayDate,
  toIsoDate,
} from '../../validators/task.validators';
import { Button } from '../button/button';
import { FormError } from '../form-error/form-error';
import { AssignedToSelect } from './components/assigned-to-select/assigned-to-select';
import { CategorySelect } from './components/category-select/category-select';
import { PrioritySelect } from './components/priority-select/priority-select';
import { SubtaskList } from './components/subtask-list/subtask-list';
import {
  NO_TASK_ERRORS,
  TASK_ERROR_MESSAGES,
  TASK_MAX_LENGTHS,
  TaskErrorField,
  TaskTextField,
} from './task-form.data';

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
  readonly task = input<Task>();
  readonly status = input<TaskStatus>('todo');
  readonly isOverlay = input(false);
  readonly saved = output<void>();
  readonly closed = output<void>();

  private readonly formBuilder = inject(FormBuilder).nonNullable;
  private readonly taskService = inject(TaskService);

  protected readonly isSaving = this.taskService.isSaving;
  /** Whether the form edits an existing task instead of creating one. */
  protected readonly isEditMode = computed(() => !!this.task());

  protected readonly errors = signal(NO_TASK_ERRORS);
  protected readonly today = toIsoDate(new Date());
  protected readonly maxLengths = TASK_MAX_LENGTHS;

  protected readonly form = this.formBuilder.group({
    title: ['', [requiredTrimmed, Validators.maxLength(TASK_MAX_LENGTHS.title)]],
    description: ['', [Validators.maxLength(TASK_MAX_LENGTHS.description)]],
    dueDate: ['', [requiredTrimmed, dueDateFormatValidator, notPastDateValidator]],
    priority: ['medium' as TaskPriority],
    category: this.formBuilder.control<TaskCategory | null>(null, Validators.required),
    assignedTo: [[] as number[]],
    subtasks: [[] as Subtask[]],
  });

  /** Fills the form as soon as a task to edit is passed in. */
  constructor() {
    effect(() => {
      const task = this.task();
      if (!task) return;
      this.fillForm(task);
      this.updateTextError('title');
      this.updateTextError('description');
    });
  }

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
   * Shows the length hint while typing and clears an error as soon as it is fixed.
   * @param field The name of the text field.
   */
  protected handleTextInput(field: TaskTextField): void {
    if (this.isAtMaxLength(field) || this.errors()[field]) this.updateTextError(field);
  }

  /**
   * Shows the length hint if the field is full, otherwise the normal error message.
   * @param field The name of the text field.
   */
  protected updateTextError(field: TaskTextField): void {
    if (!this.isAtMaxLength(field)) return this.updateError(field);
    const message = `Max. ${TASK_MAX_LENGTHS[field]} characters`;
    this.errors.update((errors) => ({ ...errors, [field]: message }));
  }

  /**
   * Checks whether a text field has reached its maximum length.
   * @param field The name of the text field.
   * @returns `true` if no more characters fit.
   */
  private isAtMaxLength(field: TaskTextField): boolean {
    return this.form.controls[field].value.length >= TASK_MAX_LENGTHS[field];
  }

  /**
   * Writes the date chosen in the calendar into the due date field.
   * @param isoDate The chosen date as yyyy-mm-dd.
   */
  protected applyPickedDate(isoDate: string): void {
    if (!isoDate) return;
    this.form.controls.dueDate.setValue(toDisplayDate(isoDate));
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
    const savedTask = await this.saveTask();
    if (!savedTask) return;
    if (!this.isEditMode()) this.clearForm();
    this.saved.emit();
  }

  /**
   * Updates the task in edit mode, otherwise creates a new one.
   * @returns The saved task, or `null` if saving failed.
   */
  private saveTask(): Promise<Task | null> {
    const task = this.task();
    if (task) return this.taskService.updateTask(task.id, this.buildChanges());
    return this.taskService.createTask(this.buildTask());
  }

  /**
   * Builds the editable task values from the form.
   * @returns The values without id, category and status.
   */
  private buildChanges(): Omit<Task, 'id' | 'category' | 'status'> {
    const values = this.form.getRawValue();
    return {
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: toIsoDate(parseDueDate(values.dueDate) as Date),
      priority: values.priority,
      assignedTo: values.assignedTo,
      subtasks: values.subtasks,
    };
  }

  /**
   * Builds a new task from the form values.
   * @returns The task without an id.
   */
  private buildTask(): Omit<Task, 'id'> {
    const category = this.form.controls.category.value as TaskCategory;
    return { ...this.buildChanges(), category, status: this.status() };
  }

  /**
   * Fills the form with the task. Category is not editable and the old due date stays valid.
   * @param task The task to edit.
   */
  private fillForm(task: Task): void {
    const dueDate = toDisplayDate(task.dueDate);
    this.form.patchValue({ ...task, description: task.description ?? '', dueDate });
    this.form.controls.category.disable();
    this.form.controls.dueDate.setValidators([
      requiredTrimmed,
      dueDateFormatValidator,
      this.allowDate(dueDate),
    ]);
    this.form.controls.dueDate.updateValueAndValidity();
  }

  /**
   * Checks that the due date is not in the past, but accepts the given date.
   * @param allowedDate The date that is always valid, as dd/mm/yyyy.
   * @returns The validator.
   */
  private allowDate(allowedDate: string): ValidatorFn {
    return (control) => (control.value === allowedDate ? null : notPastDateValidator(control));
  }
}
