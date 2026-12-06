import { Component } from '@angular/core';
import { LandscapeBlocker } from './layout/landscape-blocker/landscape-blocker';
import { MainLayout } from './layout/main-layout/main-layout';
import { Toast } from './shared/components/toast/toast';

@Component({
  imports: [LandscapeBlocker, MainLayout, Toast],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
}
