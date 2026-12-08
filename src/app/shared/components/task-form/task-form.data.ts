export const TASK_ERROR_MESSAGES: Record<string, string> = {
  required: 'This field is required',
  dateFormat: 'Use the format dd/mm/yyyy',
  pastDate: 'The date must not be in the past',
};

export const NO_TASK_ERRORS = { title: '', dueDate: '' };

export type TaskErrorField = keyof typeof NO_TASK_ERRORS;
