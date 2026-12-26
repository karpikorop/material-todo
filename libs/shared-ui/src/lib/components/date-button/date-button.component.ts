import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OverlayModule } from '@angular/cdk/overlay';
import {
  DateSelectionMenuComponent,
  DateSelectionResult,
} from '../date-selection-menu/date-selection-menu.component';
import { SleekButtonComponent } from '../sleek-button/sleek-button.component';
import { DateTime } from 'luxon';

@Component({
  selector: 'lib-date-button',
  standalone: true,
  imports: [CommonModule, OverlayModule, DateSelectionMenuComponent, SleekButtonComponent],
  templateUrl: './date-button.component.html',
  styleUrls: ['./date-button.component.scss'],
})
export class DateButtonComponent {
  @Input() startDate: DateTime | null = null;
  @Input() endDate: DateTime | null = null;
  @Input() isAllDay = true;

  @Output() selectionChange = new EventEmitter<DateSelectionResult>();

  protected isDateMenuOpen = false;

  protected get buttonText(): string {
    if (!this.startDate) return 'Date';

    let text = this.startDate.toFormat('MMM d');
    if (this.endDate && !this.endDate.hasSame(this.startDate, 'day')) {
      text += ' - ' + this.endDate.toFormat('MMM d');
    }

    if (!this.isAllDay) {
      text += `, ${this.startDate.toFormat('HH:mm')}`;
      if (
        this.endDate &&
        (!this.endDate.hasSame(this.startDate, 'day') ||
          this.endDate.toFormat('HH:mm') !== this.startDate.toFormat('HH:mm'))
      ) {
        text += ` - ${this.endDate.toFormat('HH:mm')}`;
      }
    }

    return text;
  }

  protected onSelectionChange(result: DateSelectionResult) {
    this.selectionChange.emit(result);
    this.isDateMenuOpen = false;
  }
}
