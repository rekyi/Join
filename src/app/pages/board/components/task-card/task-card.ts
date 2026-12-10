import { Component, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { ContactService } from '../../../../core/services/contact.service';
import { TaskService } from '../../../../core/services/task.service';
import { Avatar } from '../../../../shared/components/avatar/avatar';
import { CATEGORIES, MAX_VISIBLE_AVATARS, PRIORITIES } from '../../../../shared/models/task.data';
import { Task, TaskStatus } from '../../../../shared/models/task.model';
import { MoveMenu } from '../move-menu/move-menu';

@Component({
  host: {
    '(click)': 'closeMoveMenu()',
    '(document:pointerdown)': 'handleDocumentPointerDown($event)',
    '(document:keydown.escape)': 'handleEscape()',
  },
  imports: [Avatar, MoveMenu],
  selector: 'app-task-card',
  styleUrl: './task-card.scss',
  templateUrl: './task-card.html',
})
export class TaskCard {
  readonly task = input.required<Task>();

  private readonly contacts = inject(ContactService).contacts;
  private readonly taskService = inject(TaskService);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly moveButton = viewChild.required<ElementRef<HTMLButtonElement>>('moveButton');

  protected readonly isMoveMenuOpen = signal(false);

  protected readonly categoryLabel = computed(
    () => CATEGORIES.find((category) => category.value === this.task().category)?.label,
  );

  protected readonly priorityLabel = computed(
    () =>
      PRIORITIES.find((priority) => priority.value === this.task().priority)?.label ??
      this.task().priority,
  );

  protected readonly assignedContacts = computed(() =>
    this.contacts().filter((contact) => this.task().assignedTo.includes(contact.id)),
  );

  protected readonly visibleContacts = computed(() =>
    this.assignedContacts().slice(0, MAX_VISIBLE_AVATARS),
  );

  protected readonly hiddenCount = computed(() =>
    Math.max(this.assignedContacts().length - MAX_VISIBLE_AVATARS, 0),
  );

  protected readonly doneCount = computed(
    () => this.task().subtasks.filter((subtask) => subtask.isDone).length,
  );

  protected toggleMoveMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isMoveMenuOpen.update((isOpen) => !isOpen);
  }

  protected moveTask(status: TaskStatus): void {
    this.closeMoveMenu();
    void this.taskService.updateStatus(this.task().id, status);
  }

  protected closeMoveMenu(): void {
    this.isMoveMenuOpen.set(false);
  }

  protected handleEscape(): void {
    if (!this.isMoveMenuOpen()) return;
    this.closeMoveMenu();
    this.moveButton().nativeElement.focus();
  }

  protected handleDocumentPointerDown(event: PointerEvent): void {
    if (this.elementRef.nativeElement.contains(event.target as Node)) return;
    this.closeMoveMenu();
  }
}
