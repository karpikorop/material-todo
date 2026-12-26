import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { SleekButtonComponent } from '../sleek-button/sleek-button.component';

@Component({
  selector: 'lib-priority-button',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatMenuModule, SleekButtonComponent],
  templateUrl: './priority-button.component.html',
  styleUrls: ['./priority-button.component.scss'],
})
export class PriorityButtonComponent {
  @Input() priority: string | null = null;
  @Output() priorityChange = new EventEmitter<string | null>();

  protected get iconClass(): string {
    if (this.priority === 'high') return 'priority-high';
    if (this.priority === 'medium') return 'priority-medium';
    if (this.priority === 'low') return 'priority-low';
    return '';
  }

  protected get iconColor(): string | null {
    if (this.priority === 'high') return 'var(--complimentary-red)';
    if (this.priority === 'medium') return 'var(--complimentary-yellow)';
    if (this.priority === 'low') return 'var(--complimentary-blue)';
    return null;
  }

  protected get text(): string {
    if (this.priority === 'high') return 'High';
    if (this.priority === 'medium') return 'Medium';
    if (this.priority === 'low') return 'Low';
    return 'Priority';
  }

  protected setPriority(p: string | null) {
    this.priorityChange.emit(p);
  }
}
