import { Service, inject, signal } from '@angular/core';
import { Subtask } from '../../shared/models/subtask.model';
import { SubtaskRow, TaskColumns, TaskRow } from '../../shared/models/task-row.model';
import { Task, TaskStatus } from '../../shared/models/task.model';
import { SupabaseService } from './supabase';
import { ToastService } from './toast';

const TASK_SELECT = '*, subtasks(*), task_assignees(contact_id)';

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

  async createTask(task: Omit<Task, 'id'>): Promise<Task | null> {
    return this.runSaving(async () => {
      const id = await this.insertTask(task);
      const created = await this.completeNewTask(id, task);
      this.tasks.update((tasks) => [...tasks, created]);
      this.toastService.showToast('Task added to board', '/assets/icons/navbar_board.svg');
      return created;
    }, null);
  }

  async updateTask(id: number, changes: Partial<Omit<Task, 'id'>>): Promise<Task | null> {
    return this.runSaving(async () => {
      await this.saveTaskChanges(id, changes);
      await this.saveRelations(id, changes);
      const updated = await this.fetchTask(id);
      this.patchTask(id, updated);
      this.toastService.showToast('Task updated');
      return updated;
    }, null);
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

  removeAssignee(contactId: number): void {
    this.tasks.update((tasks) =>
      tasks.map((task) => ({
        ...task,
        assignedTo: task.assignedTo.filter((id) => id !== contactId),
      })),
    );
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
      .select(TASK_SELECT)
      .order('id')
      .order('id', { referencedTable: 'subtasks' })
      .overrideTypes<TaskRow[], { merge: false }>();

    if (error) throw error;
    return data.map((row) => this.formatTask(row));
  }

  private async fetchTask(id: number): Promise<Task> {
    const { data, error } = await this.supabase
      .from('tasks')
      .select(TASK_SELECT)
      .eq('id', id)
      .order('id', { referencedTable: 'subtasks' })
      .single<TaskRow>();

    if (error) throw error;
    return this.formatTask(data);
  }

  private async insertTask(task: Omit<Task, 'id'>): Promise<number> {
    const { data } = await this.supabase
      .from('tasks')
      .insert(this.formatTaskColumns(task))
      .select('id')
      .single()
      .throwOnError();

    return data.id;
  }

  private async completeNewTask(id: number, task: Omit<Task, 'id'>): Promise<Task> {
    try {
      await this.saveRelations(id, task);
      return await this.fetchTask(id);
    } catch (error) {
      await this.removeTask(id);
      throw error;
    }
  }

  private async saveTaskChanges(id: number, changes: Partial<Omit<Task, 'id'>>): Promise<void> {
    const columns = this.formatTaskColumns(changes);
    await this.supabase.from('tasks').update(columns).eq('id', id).throwOnError();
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

  private async saveRelations(id: number, changes: Partial<Omit<Task, 'id'>>): Promise<void> {
    if (changes.subtasks) await this.saveSubtasks(id, changes.subtasks);
    if (changes.assignedTo) await this.saveAssignees(id, changes.assignedTo);
  }

  private async saveSubtasks(taskId: number, subtasks: Subtask[]): Promise<void> {
    const stored = subtasks.filter((subtask) => subtask.id);
    const added = subtasks.filter((subtask) => !subtask.id);

    await this.removeOldSubtasks(taskId, stored);
    if (stored.length) await this.updateSubtasks(taskId, stored);
    if (added.length) await this.insertSubtasks(taskId, added);
  }

  private async removeOldSubtasks(taskId: number, stored: Subtask[]): Promise<void> {
    const storedIds = stored.map((subtask) => subtask.id).join();

    await this.supabase
      .from('subtasks')
      .delete()
      .eq('task_id', taskId)
      .not('id', 'in', `(${storedIds})`)
      .throwOnError();
  }

  private async updateSubtasks(taskId: number, stored: Subtask[]): Promise<void> {
    const rows = stored.map(({ id, title, isDone }) => ({
      id,
      task_id: taskId,
      title,
      is_done: isDone,
    }));
    await this.supabase.from('subtasks').upsert(rows).throwOnError();
  }

  private async insertSubtasks(taskId: number, added: Subtask[]): Promise<void> {
    const rows = added.map(({ title, isDone }) => ({ task_id: taskId, title, is_done: isDone }));
    await this.supabase.from('subtasks').insert(rows).throwOnError();
  }

  private async saveAssignees(taskId: number, contactIds: number[]): Promise<void> {
    await this.removeOldAssignees(taskId, contactIds);
    if (!contactIds.length) return;

    const rows = contactIds.map((contactId) => ({ task_id: taskId, contact_id: contactId }));
    await this.supabase
      .from('task_assignees')
      .upsert(rows, { ignoreDuplicates: true })
      .throwOnError();
  }

  private async removeOldAssignees(taskId: number, contactIds: number[]): Promise<void> {
    await this.supabase
      .from('task_assignees')
      .delete()
      .eq('task_id', taskId)
      .not('contact_id', 'in', `(${contactIds.join()})`)
      .throwOnError();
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

  private formatTaskColumns(task: Partial<Omit<Task, 'id'>>): TaskColumns {
    return {
      title: task.title?.trim(),
      description: task.description?.trim(),
      due_date: task.dueDate,
      priority: task.priority,
      category: task.category,
      status: task.status,
    };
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
