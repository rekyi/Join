import { Component, input, output } from '@angular/core';
import { Overlay } from '../../../../shared/components/overlay/overlay';
import { Task } from '../../../../shared/models/task.model';  

@Component({
  imports: [Overlay],
  selector: 'app-task-detail',
  styleUrl: './task-detail.scss',
  templateUrl: './task-detail.html',
})
export class TaskDetail {
  readonly task = input.required<Task>();
  readonly closed = output<void>();
}
