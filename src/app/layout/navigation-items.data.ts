/** A single entry of the main navigation. */
export interface NavigationItem {
  label: string;
  path: string;
  icon: string;
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  { label: 'Summary', path: '/summary', icon: '/icons/navbar_summary.svg' },
  { label: 'Add Task', path: '/add-task', icon: '/icons/navbar_add_task.svg' },
  { label: 'Board', path: '/board', icon: '/icons/navbar_board.svg' },
  { label: 'Contacts', path: '/contacts', icon: '/icons/navbar_contacts.svg' },
];
