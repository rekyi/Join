import { Component, input, output } from '@angular/core';
import { Task, TaskOption, TaskStatus } from '../../../../shared/models/task.model';
import { TaskCard } from '../task-card/task-card';

@Component({
  imports: [TaskCard],
  selector: 'app-board-column',
  styleUrl: './board-column.scss',
  templateUrl: './board-column.html',
})
export class BoardColumn {
  readonly column = input.required<TaskOption<TaskStatus>>();
  readonly tasks = input.required<readonly Task[]>();
  readonly addRequested = output<void>();
}
