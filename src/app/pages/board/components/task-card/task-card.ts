import { Component, computed, inject, input } from '@angular/core';
import { ContactService } from '../../../../core/services/contact.service';
import { Avatar } from '../../../../shared/components/avatar/avatar';
import { CATEGORIES } from '../../../../shared/models/task.data';
import { Task } from '../../../../shared/models/task.model';

@Component({
  imports: [Avatar],
  selector: 'app-task-card',
  styleUrl: './task-card.scss',
  templateUrl: './task-card.html',
})
export class TaskCard {
  readonly task = input.required<Task>();

  private readonly contacts = inject(ContactService).contacts;

  protected readonly categoryLabel = computed(
    () => CATEGORIES.find((category) => category.value === this.task().category)?.label,
  );

  protected readonly assignedContacts = computed(() =>
    this.contacts().filter((contact) => this.task().assignedTo.includes(contact.id)),
  );

  protected readonly doneCount = computed(
    () => this.task().subtasks.filter((subtask) => subtask.isDone).length,
  );
}
