import { Component, computed, inject, signal } from '@angular/core';
import { TaskService } from '../../core/services/task.service';
import { Button } from '../../shared/components/button/button';
import { TASK_STATUSES } from '../../shared/models/task.data';
import { Task } from '../../shared/models/task.model';
import { BoardColumn } from './components/board-column/board-column';

@Component({
  imports: [BoardColumn, Button],
  selector: 'app-board',
  styleUrl: './board.scss',
  templateUrl: './board.html',
})
export class Board {
  private readonly tasks = inject(TaskService).tasks;

  protected readonly searchTerm = signal('');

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

  private matchesSearch(task: Task, term: string): boolean {
    const description = task.description ?? '';
    return task.title.toLowerCase().includes(term) || description.toLowerCase().includes(term);
  }
}
