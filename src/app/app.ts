import { Component, inject } from '@angular/core';
import { MainLayout } from './layout/main-layout/main-layout';
import { SupabaseService } from './core/services/supabase';
import { Toast } from './shared/components/toast/toast';

@Component({
  imports: [MainLayout, Toast],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  dbService = inject(SupabaseService);
}
