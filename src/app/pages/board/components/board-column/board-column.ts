import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, computed, inject, input, output } from '@angular/core';
import { TaskService } from '../../../../core/services/task.service';
import { PRIORITIES } from '../../../../shared/models/task.data';
import { Task, TaskOption, TaskStatus } from '../../../../shared/models/task.model';
import { TaskCard } from '../task-card/task-card';

const DRAG_DELAY = { mouse: 0, touch: 250 };

@Component({
  standalone: true,
  imports: [CdkDrag, CdkDropList, TaskCard],
  selector: 'app-board-column',
  styleUrl: './board-column.scss',
  templateUrl: './board-column.html',
})
export class BoardColumn {
  private readonly taskService = inject(TaskService);

  readonly column = input.required<TaskOption<TaskStatus>>();
  readonly tasks = input.required<readonly Task[]>();
  readonly addRequested = output<void>();
  readonly taskSelected = output<number>();
  protected readonly dragDelay = DRAG_DELAY;

  protected readonly taskOrder = computed(() => {
    const sorted = [...this.taskService.tasks()].sort((a, b) => this.compareTasks(a, b));
    return new Map(sorted.map((task, index) => [task.id, index]));
  });

  protected moveTask({ item }: CdkDragDrop<unknown, unknown, Task>): void {
    void this.taskService.updateStatus(item.data.id, this.column().value);
  }

  private compareTasks(a: Task, b: Task): number {
    return (
      a.dueDate.localeCompare(b.dueDate) ||
      this.getPriorityRank(a) - this.getPriorityRank(b) ||
      a.id - b.id
    );
  }

  private getPriorityRank(task: Task): number {
    return PRIORITIES.findIndex(({ value }) => value === task.priority);
  }
}
