import { TaskCategory, TaskOption, TaskPriority, TaskStatus } from './task.model';

export const MAX_VISIBLE_AVATARS = 3;

export const TASK_STATUSES: readonly TaskOption<TaskStatus>[] = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'await-feedback', label: 'Await feedback' },
  { value: 'done', label: 'Done' },
];

export const PRIORITIES: readonly TaskOption<TaskPriority>[] = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export const CATEGORIES: readonly TaskOption<TaskCategory>[] = [
  { value: 'technical-task', label: 'Technical Task' },
  { value: 'user-story', label: 'User Story' },
];
