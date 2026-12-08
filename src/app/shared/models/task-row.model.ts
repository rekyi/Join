import { TaskCategory, TaskPriority, TaskStatus } from './task.model';

export interface SubtaskRow {
  id: number;
  title: string;
  is_done: boolean;
}

export interface TaskAssigneeRow {
  contact_id: number;
}

export interface TaskRow {
  id: number;
  title: string;
  description: string | null;
  due_date: string;
  priority: TaskPriority;
  category: TaskCategory;
  status: TaskStatus;
  subtasks: SubtaskRow[];
  task_assignees: TaskAssigneeRow[];
}

export type TaskColumns = Partial<Omit<TaskRow, 'id' | 'subtasks' | 'task_assignees'>>;
