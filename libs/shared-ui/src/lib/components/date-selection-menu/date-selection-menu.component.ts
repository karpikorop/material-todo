import { Component, EventEmitter, Input, Output, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MatNativeDateModule,
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_NATIVE_DATE_FORMATS,
} from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';
import { TimeDropdownComponent } from '../time-dropdown/time-dropdown.component';
import { SleekCalendarComponent } from '../sleek-calendar/sleek-calendar.component';
import { SleekButtonComponent } from '../sleek-button/sleek-button.component';
import { CustomDateAdapter } from '../../adapters/custom-date.adapter';
import { DateTime } from 'luxon';

export interface DateSelectionResult {
  startDate: DateTime | null;
  endDate: DateTime | null;
  isAllDay: boolean;
}

@Component({
  selector: 'lib-date-selection-menu',
  standalone: true,
  imports: [
    CommonModule,
    MatTabsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatDividerModule,
    FormsModule,
    TimeDropdownComponent,
    SleekCalendarComponent,
    SleekButtonComponent,
  ],
  templateUrl: './date-selection-menu.component.html',
  styleUrl: './date-selection-menu.component.scss',
  providers: [
    { provide: DateAdapter, useClass: CustomDateAdapter },
    {
      provide: MAT_DATE_FORMATS,
      useValue: {
        ...MAT_NATIVE_DATE_FORMATS,
        display: { ...MAT_NATIVE_DATE_FORMATS.display, dateInput: 'input' },
      },
    },
  ],
})
export class DateSelectionMenuComponent implements OnInit {
  @Input() initialStartDate: DateTime | null = null;
  @Input() initialEndDate: DateTime | null = null;
  @Input() isAllDay = true;

  @Output() selectionChange = new EventEmitter<DateSelectionResult>();

  // Unified State
  protected startDate: DateTime | null = null;
  protected endDate: DateTime | null = null;
  protected timeIsSet = false;

  protected activeTabIndex = 0;

  ngOnInit(): void {
    if (this.initialStartDate) {
      this.startDate = this.initialStartDate;
      this.timeIsSet = !this.isAllDay;

      if (this.initialEndDate) {
        this.endDate = this.initialEndDate;
        this.activeTabIndex = 1;
        this.syncJSDates();
      } else {
        this.populateDefaultEndDate();
        this.activeTabIndex = 0;
      }
    }
  }

  @HostListener('keydown.enter')
  protected onEnterKey() {
    this.save();
  }

  protected setQuickDate(daysOffset: number) {
    this.startDate = this.keepTime(
      DateTime.now().plus({ days: daysOffset }).startOf('day'),
      this.startDate
    );
    this.populateDefaultEndDate();
  }

  private keepTime(day: DateTime, previous: DateTime | null): DateTime {
    if (!this.timeIsSet || !previous) return day;
    return day.set({ hour: previous.hour, minute: previous.minute });
  }

  protected startJSDate: Date | null = null;
  protected endJSDate: Date | null = null;

  private syncJSDates() {
    this.startJSDate = this.startDate ? this.startDate.toJSDate() : null;
    this.endJSDate = this.endDate ? this.endDate.toJSDate() : null;
  }

  protected onStartDateChange(date: Date | null) {
    this.startDate = date
      ? this.keepTime(DateTime.fromJSDate(date).startOf('day'), this.startDate)
      : null;
    this.populateDefaultEndDate();
  }

  protected onStartDateChangeFromCalendar(date: DateTime | null) {
    this.startDate = date ? this.keepTime(date.startOf('day'), this.startDate) : null;
    this.populateDefaultEndDate();
  }

  protected onEndDateChange(date: Date | null) {
    this.endDate = date
      ? this.keepTime(DateTime.fromJSDate(date).startOf('day'), this.endDate)
      : null;
    this.syncJSDates();
  }

  protected get startTimeString(): string | null {
    if (!this.startDate || !this.timeIsSet) return null;
    return this.startDate.toFormat('HH:mm');
  }

  protected get endTimeString(): string | null {
    if (!this.endDate || !this.timeIsSet) return null;
    return this.endDate.toFormat('HH:mm');
  }

  protected onStartTimeChange(val: string | null) {
    if (val && this.startDate) {
      const [hours, minutes] = val.split(':').map(Number);
      this.startDate = this.startDate.set({ hour: hours, minute: minutes });
      this.timeIsSet = true;
      this.populateDefaultEndDate(true);
    } else if (!val && this.startDate) {
      this.startDate = this.startDate.startOf('day');
      this.timeIsSet = false;
      this.populateDefaultEndDate();
    }
  }

  protected onEndTimeChange(val: string | null) {
    if (val && this.endDate) {
      const [hours, minutes] = val.split(':').map(Number);
      this.endDate = this.endDate.set({ hour: hours, minute: minutes });
    } else if (!val && this.endDate) {
      this.endDate = this.endDate.startOf('day');
    }
  }

  protected save() {
    this.emitSelection();
  }

  protected clear() {
    this.startDate = null;
    this.endDate = null;
    this.timeIsSet = false;
    this.syncJSDates();
    this.emitSelection();
  }

  private populateDefaultEndDate(preservePreviousEndMinute = false) {
    if (!this.startDate) return;

    if (this.timeIsSet) {
      if (!preservePreviousEndMinute || !this.endDate) {
        this.endDate = this.startDate.plus({ hours: 1 });
      } else {
        // Only update the day if time was already explicitly matched
        this.endDate = this.endDate.set({
          year: this.startDate.year,
          month: this.startDate.month,
          day: this.startDate.day,
        });
      }
      if (this.endDate.toMillis() <= this.startDate.toMillis()) {
        this.endDate = this.startDate.plus({ hours: 1 });
      }
    } else {
      this.endDate = this.startDate.startOf('day');
    }
    this.syncJSDates();
  }

  private emitSelection() {
    if (this.activeTabIndex === 0) {
      this.selectionChange.emit({
        startDate: this.startDate,
        endDate: null,
        isAllDay: !this.timeIsSet,
      });
    } else {
      this.selectionChange.emit({
        startDate: this.startDate,
        endDate: this.endDate,
        isAllDay: !this.timeIsSet,
      });
    }
  }
}
