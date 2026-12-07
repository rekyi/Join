import { Component, computed, signal } from '@angular/core';
import { Button } from '../../shared/components/button/button';
import { TASK_STATUSES } from '../../shared/models/task.data';
import { BoardColumn } from './components/board-column/board-column';
import { TEST_TASKS } from './test-tasks.data';

@Component({
  imports: [BoardColumn, Button],
  selector: 'app-board',
  styleUrl: './board.scss',
  templateUrl: './board.html',
})
export class Board {
  private readonly tasks = signal(TEST_TASKS);

  protected readonly columns = computed(() =>
    TASK_STATUSES.map((status) => ({
      ...status,
      tasks: this.tasks().filter((task) => task.status === status.value),
    })),
  );
}
