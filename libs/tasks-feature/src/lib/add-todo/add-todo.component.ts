import {
  Component,
  ElementRef,
  ViewChild,
  inject,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EntryService } from 'entries-data-access';
import { NotificationService, IS_MOBILE } from 'core-data-access';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EntryType, TaskStatus, newTaskData } from '@shared';
import {
  TaskDetailsDialogComponent,
  DateSelectionResult,
  DateButtonComponent,
  PriorityButtonComponent,
} from 'shared-ui';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-add-todo',
  standalone: true,
  providers: [DatePipe],
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltip,
    MatDialogModule,
    DateButtonComponent,
    PriorityButtonComponent,
  ],
  templateUrl: './add-todo.component.html',
  styleUrl: './add-todo.component.scss',
})
export class AddTodoComponent {
  @Input({ required: true }) projectId!: string;
  @Output() todoAdded = new EventEmitter<void>();

  @ViewChild('taskInput') taskInput!: ElementRef;

  private fb = inject(FormBuilder);
  private entryService = inject(EntryService);
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);
  protected isMobileView = inject(IS_MOBILE);

  addTodoForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    startDate: [null],
    endDate: [null],
    isAllDay: [true],
    priority: [null],
  });

  onDateSelectionChange(result: DateSelectionResult): void {
    this.addTodoForm.patchValue({
      startDate: result.startDate,
      endDate: result.endDate,
      isAllDay: result.isAllDay,
    });
  }

  setPriority(p: string | null): void {
    this.addTodoForm.patchValue({ priority: p });
  }

  private buildTaskData(data: any): newTaskData {
    let startTime: string | undefined;
    let endTime: string | undefined;

    if (data.startDate) {
      startTime = data.startDate.toISO();
    }

    if (data.endDate) {
      let endDateTime = data.endDate;
      if (data.isAllDay) {
        endDateTime = endDateTime.set({ hour: 23, minute: 59, second: 59, millisecond: 999 });
      }
      endTime = endDateTime.toISO();
    }

    return {
      type: EntryType.TASK,
      title: data.title,
      projectId: this.projectId,
      status: TaskStatus.TODO,
      isAllDay: data.isAllDay || false,
      ...(data.description && { description: data.description }),
      ...(startTime && { startTime }),
      ...(endTime && { endTime }),
      ...(data.priority && { priority: data.priority }),
    };
  }

  onSubmit(): void {
    if (this.addTodoForm.invalid) {
      return;
    }

    const newTodoData = this.buildTaskData(this.addTodoForm.value);

    this.saveTask(newTodoData);
  }

  openDetailsDialog(): void {
    const dialogRef = this.dialog.open(TaskDetailsDialogComponent, {
      width: '600px',
      data: this.addTodoForm.value,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const newTodoData = this.buildTaskData(result);
        this.saveTask(newTodoData);
      }
    });
  }

  private saveTask(data: newTaskData): void {
    this.entryService
      .addTodo(data)
      .then(() => {
        this.addTodoForm.reset();
        this.todoAdded.emit();
      })
      .catch((error) => {
        this.notificationService.showError('Failed to add task.', error);
      });
  }
}
