import { Service, inject, signal } from '@angular/core';
import { Subtask } from '../../shared/models/subtask.model';
import { SubtaskRow, TaskRow } from '../../shared/models/task-row.model';
import { Task, TaskStatus } from '../../shared/models/task.model';
import { SupabaseService } from './supabase';
import { ToastService } from './toast';

@Service()
export class TaskService {
  private readonly supabase = inject(SupabaseService).client;
  private readonly toastService = inject(ToastService);

  readonly tasks = signal<Task[]>([]);
  readonly isSaving = signal(false);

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

  async updateStatus(id: number, status: TaskStatus): Promise<void> {
    const previous = this.getTask(id)?.status;
    if (!previous || previous === status) return;

    this.patchTask(id, { status });
    await this.saveOrUndo(
      () => this.saveStatus(id, status),
      () => this.patchTask(id, { status: previous }),
    );
  }

  async toggleSubtask(taskId: number, subtaskId: number): Promise<void> {
    const subtask = this.getTask(taskId)?.subtasks.find(({ id }) => id === subtaskId);
    if (!subtask) return;

    const isDone = !subtask.isDone;
    this.setSubtaskDone(taskId, subtaskId, isDone);
    await this.saveOrUndo(
      () => this.saveSubtaskDone(subtaskId, isDone),
      () => this.setSubtaskDone(taskId, subtaskId, !isDone),
    );
  }

  async deleteTask(id: number): Promise<boolean> {
    return this.runSaving<boolean>(async () => {
      await this.removeTask(id);
      this.tasks.update((tasks) => tasks.filter((task) => task.id !== id));
      this.toastService.showToast('Task deleted');
      return true;
    }, false);
  }

  private getTask(id: number): Task | undefined {
    return this.tasks().find((task) => task.id === id);
  }

  private patchTask(id: number, changes: Partial<Task>): void {
    this.tasks.update((tasks) =>
      tasks.map((task) => (task.id === id ? { ...task, ...changes } : task)),
    );
  }

  private setSubtaskDone(taskId: number, subtaskId: number, isDone: boolean): void {
    const subtasks = this.getTask(taskId)?.subtasks.map((subtask) =>
      subtask.id === subtaskId ? { ...subtask, isDone } : subtask,
    );
    if (subtasks) this.patchTask(taskId, { subtasks });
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

  private async saveStatus(id: number, status: TaskStatus): Promise<void> {
    await this.supabase.from('tasks').update({ status }).eq('id', id).throwOnError();
  }

  private async saveSubtaskDone(id: number, isDone: boolean): Promise<void> {
    await this.supabase.from('subtasks').update({ is_done: isDone }).eq('id', id).throwOnError();
  }

  private async removeTask(id: number): Promise<void> {
    await this.supabase.from('tasks').delete().eq('id', id).throwOnError();
  }

  private async runSaving<T>(operation: () => Promise<T>, fallback: T): Promise<T> {
    this.isSaving.set(true);
    try {
      return await operation();
    } catch {
      this.showError();
      return fallback;
    } finally {
      this.isSaving.set(false);
    }
  }

  private async saveOrUndo(save: () => Promise<void>, undo: () => void): Promise<void> {
    try {
      await save();
    } catch {
      undo();
      this.showError();
    }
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
