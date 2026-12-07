import { Task } from '../../shared/models/task.model';

export const TEST_TASKS: readonly Task[] = [
  {
    id: 1,
    title: 'Kochwelt Page & Recipe Recommender',
    description: 'Build start page with recipe recommendation and a link to the recipe of the day.',
    dueDate: '2027-01-15',
    priority: 'medium',
    category: 'user-story',
    status: 'in-progress',
    assignedTo: [1, 2, 3],
    subtasks: [
      { id: 1, title: 'Implement recipe recommendation', isDone: true },
      { id: 2, title: 'Start page layout', isDone: false },
    ],
  },
  {
    id: 2,
    title: 'HTML Base Template Creation',
    description: 'Create reusable HTML base templates for all pages of the website.',
    dueDate: '2027-01-20',
    priority: 'low',
    category: 'technical-task',
    status: 'await-feedback',
    assignedTo: [2, 4],
    subtasks: [],
  },
  {
    id: 3,
    title: 'Daily Kochwelt Recipe',
    description: 'Implement daily recipe and portion calculator.',
    dueDate: '2027-01-22',
    priority: 'medium',
    category: 'user-story',
    status: 'await-feedback',
    assignedTo: [1, 5],
    subtasks: [],
  },
  {
    id: 4,
    title: 'CSS Architecture Planning',
    description: 'Define CSS naming conventions and structure for the whole project.',
    dueDate: '2026-12-18',
    priority: 'urgent',
    category: 'technical-task',
    status: 'done',
    assignedTo: [3],
    subtasks: [
      { id: 3, title: 'Establish CSS methodology', isDone: true },
      { id: 4, title: 'Set up base styles', isDone: true },
    ],
  },
];
