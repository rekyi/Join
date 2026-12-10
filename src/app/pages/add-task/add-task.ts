import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TaskForm } from '../../shared/components/task-form/task-form';
import { TASK_STATUSES } from '../../shared/models/task.data';
import { TaskStatus } from '../../shared/models/task.model';

@Component({
  imports: [TaskForm],
  selector: 'app-add-task',
  styleUrl: './add-task.scss',
  templateUrl: './add-task.html',
})
export class AddTask {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly queryParams = toSignal(this.route.queryParamMap);

  /** The status from the query parameter, or `todo` if it is missing or invalid. */
  protected readonly status = computed(() => {
    const value = this.queryParams()?.get('status');
    const isValidStatus = TASK_STATUSES.some((status) => status.value === value);
    return isValidStatus ? (value as TaskStatus) : 'todo';
  });

  /**
   * Opens the board after the task was saved.
   */
  protected openBoard(): void {
    this.router.navigate(['/board']);
  }
}
