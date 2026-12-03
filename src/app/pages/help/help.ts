import { Component } from '@angular/core';
import { TextPage } from '../../shared/components/text-page/text-page';

@Component({
  imports: [TextPage],
  selector: 'app-help',
  styleUrl: './help.scss',
  templateUrl: './help.html',
})
export class Help {}
