import { Component, computed, inject } from '@angular/core';
import { TaskService } from '../../core/services/task.service';
import { Button } from '../../shared/components/button/button';
import { TASK_STATUSES } from '../../shared/models/task.data';
import { BoardColumn } from './components/board-column/board-column';

@Component({
  imports: [BoardColumn, Button],
  selector: 'app-board',
  styleUrl: './board.scss',
  templateUrl: './board.html',
})
export class Board {
  private readonly tasks = inject(TaskService).tasks;

  protected readonly columns = computed(() =>
    TASK_STATUSES.map((status) => ({
      ...status,
      tasks: this.tasks().filter((task) => task.status === status.value),
    })),
  );
}
