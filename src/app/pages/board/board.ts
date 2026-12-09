import { CdkDropListGroup } from '@angular/cdk/drag-drop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
import { Button } from '../../shared/components/button/button';
import { Overlay } from '../../shared/components/overlay/overlay';
import { TaskForm } from '../../shared/components/task-form/task-form';
import { TASK_STATUSES } from '../../shared/models/task.data';
import { Task, TaskStatus } from '../../shared/models/task.model';
import { BoardColumn } from './components/board-column/board-column';
import { TaskDetail } from './components/task-detail/task-detail';
const BELOW_DESKTOP = '(width < 1024px)';

@Component({
  imports: [BoardColumn, Button, CdkDropListGroup, Overlay, TaskForm, TaskDetail],
  selector: 'app-board',
  styleUrl: './board.scss',
  templateUrl: './board.html',
})
export class Board {
  private readonly router = inject(Router);
  private readonly tasks = inject(TaskService).tasks;
  private readonly belowDesktop = toSignal(inject(BreakpointObserver).observe(BELOW_DESKTOP));

  protected readonly isBelowDesktop = computed(() => this.belowDesktop()?.matches ?? false);

  protected readonly newTaskStatus = signal<TaskStatus | undefined>(undefined);

  protected readonly searchTerm = signal('');

  protected readonly selectedTaskId = signal<number | undefined>(undefined);

  protected readonly selectedTask = computed(() =>
    this.tasks().find((task) => task.id === this.selectedTaskId()),
  );
  
  private readonly filteredTasks = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.tasks().filter((task) => this.matchesSearch(task, term));
  });

  protected readonly hasNoResults = computed(
    () => this.searchTerm().trim() !== '' && this.filteredTasks().length === 0,
  );

  protected readonly columns = computed(() =>
    TASK_STATUSES.map((status) => ({
      ...status,
      tasks: this.filteredTasks().filter((task) => task.status === status.value),
    })),
  );

  protected openAddTask(status: TaskStatus): void {
    if (this.isBelowDesktop()) {
      void this.router.navigate(['/add-task'], { queryParams: { status } });
      return;
    }
    this.newTaskStatus.set(status);
  }

  private matchesSearch(task: Task, term: string): boolean {
    const description = task.description ?? '';
    return task.title.toLowerCase().includes(term) || description.toLowerCase().includes(term);
  }
}
