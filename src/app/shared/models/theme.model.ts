export type ThemeMode = 'light' | 'dark' | 'system';

export type Theme = Exclude<ThemeMode, 'system'>;
