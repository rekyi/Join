import { Component } from '@angular/core';
import { PageTitle } from '../../shared/components/page-title/page-title';

@Component({
  imports: [PageTitle],
  selector: 'app-summary',
  styleUrl: './summary.scss',
  templateUrl: './summary.html',
})
export class Summary {}
