import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { inject } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { Task, TaskPriority, TaskStatus } from '@shared';
import {
  TaskDetailsDialogComponent,
  TaskDetailsDialogData,
  TaskDetailsDialogResult,
} from 'shared-ui';
import { DateTime } from 'luxon';

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  [TaskPriority.HIGH]: 'var(--complimentary-red)',
  [TaskPriority.MEDIUM]: 'var(--complimentary-yellow)',
  [TaskPriority.LOW]: 'var(--complimentary-blue)',
};

@Component({
  selector: 'app-todo-item',
  standalone: true,
  imports: [CommonModule, MatCheckboxModule, MatIconModule, MatButtonModule, MatTooltipModule],
  templateUrl: './todo-item.component.html',
  styleUrl: './todo-item.component.scss',
})
export class TodoItemComponent {
  private dialog = inject(MatDialog);
  @Input({ required: true }) todo!: Task;

  @Output() update = new EventEmitter<{ todoId: string; data: Partial<Omit<Task, 'id'>> }>();
  @Output() delete = new EventEmitter<string>();

  protected isHovered = signal(false);

  protected get dateText(): string {
    if (!this.todo.startTime) return '';
    const start = DateTime.fromISO(this.todo.startTime);
    const end = this.todo.endTime ? DateTime.fromISO(this.todo.endTime) : null;

    let text = start.toFormat('MMM d');
    if (end && !end.hasSame(start, 'day')) {
      text += ' - ' + end.toFormat('MMM d');
    }
    if (this.todo.isAllDay === false) {
      text += `, ${start.toFormat('HH:mm')}`;
      if (end && !end.hasSame(start, 'minute')) {
        text += ` - ${end.toFormat('HH:mm')}`;
      }
    }
    return text;
  }

  protected get priorityColor(): string | null {
    return this.todo.priority ? PRIORITY_COLORS[this.todo.priority] : null;
  }

  protected onStatusChange(checked: boolean): void {
    const newStatus = checked ? TaskStatus.DONE : TaskStatus.TODO;
    this.update.emit({ todoId: this.todo.id, data: { status: newStatus } });
  }

  protected onDelete(): void {
    this.delete.emit(this.todo.id);
  }

  protected onEdit(): void {
    const data: TaskDetailsDialogData = {
      title: this.todo.title,
      description: this.todo.description,
      startDate: this.todo.startTime ? DateTime.fromISO(this.todo.startTime) : undefined,
      endDate: this.todo.endTime ? DateTime.fromISO(this.todo.endTime) : undefined,
      isAllDay: this.todo.isAllDay ?? true,
      priority: this.todo.priority,
    };

    this.dialog
      .open<TaskDetailsDialogComponent, TaskDetailsDialogData, TaskDetailsDialogResult>(
        TaskDetailsDialogComponent,
        { width: '600px', data }
      )
      .afterClosed()
      .subscribe((result) => {
        if (!result) return;
        const endDate = result.isAllDay ? result.endDate?.endOf('day') : result.endDate;
        this.update.emit({
          todoId: this.todo.id,
          data: {
            title: result.title,
            description: result.description || undefined,
            isAllDay: result.isAllDay,
            priority: result.priority ?? undefined,
            startTime: result.startDate?.toISO() ?? undefined,
            endTime: endDate?.toISO() ?? undefined,
          },
        });
      });
  }
}
