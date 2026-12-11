import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { LOG_IN_ITEM, NAVIGATION_ITEMS } from '../navigation-items.data';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.scss',
  templateUrl: './navbar.html',
})
export class Navbar {
  private readonly authService = inject(AuthService);
  protected readonly navigationItems = computed(() =>
    this.authService.isLoggedOut() ? [LOG_IN_ITEM] : NAVIGATION_ITEMS,
  );
}
