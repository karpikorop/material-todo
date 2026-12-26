import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DateAdapter } from '@angular/material/core';
import { CustomDateAdapter } from '../../adapters/custom-date.adapter';
import { DateTime } from 'luxon';

@Component({
  selector: 'lib-sleek-calendar',
  standalone: true,
  imports: [MatDatepickerModule],
  templateUrl: './sleek-calendar.component.html',
  styleUrls: ['./sleek-calendar.component.scss'],
  providers: [{ provide: DateAdapter, useClass: CustomDateAdapter }],
})
export class SleekCalendarComponent {
  private _selected: DateTime | null = null;
  protected jsDate: Date | null = null;

  @Input()
  set selected(val: DateTime | null) {
    this._selected = val;
    this.jsDate = val ? val.toJSDate() : null;
  }

  get selected(): DateTime | null {
    return this._selected;
  }

  @Output() selectedChange = new EventEmitter<DateTime | null>();

  protected onDateChange(date: Date | null) {
    this.selectedChange.emit(date ? DateTime.fromJSDate(date).startOf('day') : null);
  }
}
