import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { OverlayModule } from '@angular/cdk/overlay';
import { TaskPriority } from '@shared';
import { DateSelectionResult } from '../../components/date-selection-menu/date-selection-menu.component';
import { DateButtonComponent } from '../../components/date-button/date-button.component';
import { PriorityButtonComponent } from '../../components/priority-button/priority-button.component';
import { DateTime } from 'luxon';

export interface TaskDetailsDialogData {
  title?: string;
  description?: string;
  startDate?: DateTime;
  endDate?: DateTime;
  isAllDay?: boolean;
  priority?: TaskPriority;
}

export interface TaskDetailsDialogResult {
  title: string;
  description?: string;
  startDate?: DateTime;
  endDate?: DateTime;
  priority?: TaskPriority;
  isAllDay: boolean;
}

@Component({
  selector: 'lib-task-details-dialog',
  standalone: true,
  providers: [],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    MatMenuModule,
    OverlayModule,
    DateButtonComponent,
    PriorityButtonComponent,
  ],
  templateUrl: './task-details-dialog.component.html',
  styleUrl: './task-details-dialog.component.scss',
})
export class TaskDetailsDialogComponent implements OnInit {
  taskForm: FormGroup;
  priorities = Object.values(TaskPriority);

  private fb = inject(FormBuilder);
  public dialogRef = inject<MatDialogRef<TaskDetailsDialogComponent>>(MatDialogRef);
  public data = inject<TaskDetailsDialogData | null>(MAT_DIALOG_DATA, { optional: true });

  constructor() {
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      startDate: [null],
      endDate: [null],
      isAllDay: [true],
      priority: [null],
    });
  }

  onDateSelectionChange(result: DateSelectionResult): void {
    this.taskForm.patchValue({
      startDate: result.startDate,
      endDate: result.endDate,
      isAllDay: result.isAllDay,
    });
  }

  setPriority(p: string | null): void {
    this.taskForm.patchValue({ priority: p });
  }

  ngOnInit(): void {
    if (this.data) {
      this.taskForm.patchValue({
        ...this.data,
      });
    }

    // Default priority to LOW if not provided, or leave as null.
    if (!this.taskForm.get('priority')?.value) {
      this.taskForm.patchValue({ priority: TaskPriority.LOW });
    }
  }

  onSave(): void {
    if (this.taskForm.valid) {
      const formValue = this.taskForm.value;

      const result: TaskDetailsDialogResult = {
        title: formValue.title,
        description: formValue.description,
        startDate: formValue.startDate,
        endDate: formValue.endDate,
        priority: formValue.priority,
        isAllDay: !!formValue.isAllDay,
      };

      this.dialogRef.close(result);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
