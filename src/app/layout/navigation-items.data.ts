/** A single entry of the main navigation. */
export interface NavigationItem {
  label: string;
  path: string;
  icon: string;
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  { label: 'Summary', path: '/summary', icon: '/assets/icons/navbar_summary.svg' },
  { label: 'Add Task', path: '/add-task', icon: '/assets/icons/navbar_add_task.svg' },
  { label: 'Board', path: '/board', icon: '/assets/icons/navbar_board.svg' },
  { label: 'Contacts', path: '/contacts', icon: '/assets/icons/navbar_contacts.svg' },
];

export const LOG_IN_ITEM: NavigationItem = {
  label: 'Log In',
  path: '/',
  icon: '/assets/icons/navbar_log_in.svg',
};
