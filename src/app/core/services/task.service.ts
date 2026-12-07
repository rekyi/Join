import { Service, inject, signal } from '@angular/core';
import { Subtask } from '../../shared/models/subtask.model';
import { SubtaskRow, TaskRow } from '../../shared/models/task-row.model';
import { Task } from '../../shared/models/task.model';
import { SupabaseService } from './supabase';
import { ToastService } from './toast';

@Service()
export class TaskService {
  private readonly supabase = inject(SupabaseService).client;
  private readonly toastService = inject(ToastService);

  readonly tasks = signal<Task[]>([]);

  constructor() {
    void this.loadTasks();
  }

  async loadTasks(): Promise<void> {
    try {
      this.tasks.set(await this.fetchTasks());
    } catch {
      this.showError();
    }
  }

  private async fetchTasks(): Promise<Task[]> {
    const { data, error } = await this.supabase
      .from('tasks')
      .select('*, subtasks(*), task_assignees(contact_id)')
      .order('id')
      .order('id', { referencedTable: 'subtasks' })
      .overrideTypes<TaskRow[], { merge: false }>();

    if (error) throw error;
    return data.map((row) => this.formatTask(row));
  }

  private formatTask(row: TaskRow): Task {
    return {
      id: row.id,
      title: row.title,
      description: row.description ?? undefined,
      dueDate: row.due_date,
      priority: row.priority,
      category: row.category,
      status: row.status,
      assignedTo: row.task_assignees.map((assignee) => assignee.contact_id),
      subtasks: row.subtasks.map((subtask) => this.formatSubtask(subtask)),
    };
  }

  private formatSubtask(row: SubtaskRow): Subtask {
    return { id: row.id, title: row.title, isDone: row.is_done };
  }

  private showError(): void {
    this.toastService.showToast('Something went wrong. Please try again.');
  }
}
