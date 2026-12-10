import { DOCUMENT, Service, computed, effect, inject, signal } from '@angular/core';
import { Theme, ThemeMode } from '../../shared/models/theme.model';

const THEME_STORAGE_KEY = 'join-theme';
const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly darkQuery = matchMedia(DARK_SCHEME_QUERY);
  private readonly isSystemDark = signal(this.darkQuery.matches);
  private readonly selectedMode = signal<ThemeMode>(this.loadMode());

  readonly mode = this.selectedMode.asReadonly();
  readonly activeTheme = computed(() => this.resolveTheme(this.mode(), this.isSystemDark()));

  constructor() {
    this.darkQuery.addEventListener('change', (event) => this.isSystemDark.set(event.matches));
    effect(() => this.applyTheme(this.activeTheme()));
    effect(() => localStorage.setItem(THEME_STORAGE_KEY, this.mode()));
  }

  setMode(mode: ThemeMode): void {
    this.selectedMode.set(mode);
  }

  private loadMode(): ThemeMode {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return this.isThemeMode(stored) ? stored : 'light';
  }

  private isThemeMode(value: string | null): value is ThemeMode {
    return value === 'light' || value === 'dark' || value === 'system';
  }

  private resolveTheme(mode: ThemeMode, isSystemDark: boolean): Theme {
    if (mode !== 'system') return mode;
    return isSystemDark ? 'dark' : 'light';
  }

  private applyTheme(theme: Theme): void {
    const root = this.document.documentElement;
    if (root.getAttribute('data-theme') === theme) return;

    root.classList.add('is-theme-switching');
    root.setAttribute('data-theme', theme);
    this.flushStyles(root);
    root.classList.remove('is-theme-switching');
  }

  private flushStyles(element: HTMLElement): void {
    getComputedStyle(element).getPropertyValue('color');
  }
}
