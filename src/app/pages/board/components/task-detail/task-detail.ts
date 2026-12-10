import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ContactService } from '../../../../core/services/contact.service';
import { Avatar } from '../../../../shared/components/avatar/avatar';
import { Overlay } from '../../../../shared/components/overlay/overlay';
import { TaskForm } from '../../../../shared/components/task-form/task-form';
import { CATEGORIES, PRIORITIES } from '../../../../shared/models/task.data';
import { Task } from '../../../../shared/models/task.model';
import { TaskService } from '../../../../core/services/task.service';

@Component({
  imports: [Avatar, Overlay, TaskForm],
  selector: 'app-task-detail',
  styleUrl: './task-detail.scss',
  templateUrl: './task-detail.html',
})
export class TaskDetail {
  readonly task = input.required<Task>();
  readonly closed = output<void>();

  private readonly contacts = inject(ContactService).contacts;
  private readonly taskService = inject(TaskService);
  protected readonly isSaving = this.taskService.isSaving;
  protected readonly isEditing = signal(false);

  protected readonly categoryLabel = computed(
    () =>
      CATEGORIES.find(({ value }) => value === this.task().category)?.label ?? this.task().category,
  );

  protected readonly priorityLabel = computed(
    () =>
      PRIORITIES.find(({ value }) => value === this.task().priority)?.label ?? this.task().priority,
  );

  protected readonly formattedDueDate = computed(() => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(this.task().dueDate);

    return match ? `${match[3]}/${match[2]}/${match[1]}` : this.task().dueDate;
  });

  protected readonly assignedContacts = computed(() =>
    this.contacts().filter((contact) => this.task().assignedTo.includes(contact.id)),
  );

  protected toggleSubtask(subtaskId: number | undefined): void {
    if (subtaskId === undefined) return;
    void this.taskService.toggleSubtask(this.task().id, subtaskId);
  }

  protected async deleteTask(): Promise<void> {
    const deleted = await this.taskService.deleteTask(this.task().id);
    if (deleted) this.closed.emit();
  }
}
