import { NativeDateAdapter } from '@angular/material/core';
import { Injectable } from '@angular/core';
// todo possible provide on global level
@Injectable()
export class CustomDateAdapter extends NativeDateAdapter {
  /** Week starts on Monday */
  override getFirstDayOfWeek(): number {
    return 1;
  }

  /** Format dates as DD/MM/YYYY for the datepicker input display */
  override format(date: Date, displayFormat: string): string {
    if (displayFormat === 'input') {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }
    return super.format(date, displayFormat);
  }
}
