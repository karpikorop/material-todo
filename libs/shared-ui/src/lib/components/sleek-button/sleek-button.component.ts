import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'lib-sleek-button',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './sleek-button.component.html',
  styleUrls: ['./sleek-button.component.scss'],
})
export class SleekButtonComponent {
  @Input() icon: string | null = null;
  @Input() label: string | null = null;
  @Input() iconColor: string | null = null;
  @Input() variant: 'primary' | 'secondary' = 'secondary';
}
