import {
  Component,
  input,
  model,
  signal,
  OnInit,
  ViewChild,
  ElementRef,
  HostListener,
  computed,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { OverlayModule } from '@angular/cdk/overlay';

@Component({
  selector: 'lib-time-dropdown',
  standalone: true,
  imports: [CommonModule, MatIconModule, OverlayModule],
  templateUrl: './time-dropdown.component.html',
  styleUrls: ['./time-dropdown.component.scss'],
})
export class TimeDropdownComponent implements OnInit {
  label = input<string>('Time');

  /** The committed HH:MM value, or null when nothing selected */
  time = model<string | null>(null);

  /** All 30-minute interval options */
  timeOptions: string[] = [];

  /** Currently focused segment for keyboard entry */
  activeSegment = signal<'hours' | 'minutes' | null>(null);

  /** Digit buffer: chars being typed into the active segment */
  digitBuffer = signal<string>('');

  /** Dropdown is open when a segment is being edited */
  isOpen = signal<boolean>(false);

  @ViewChild('trigger') private triggerRef!: ElementRef<HTMLElement>;
  @ViewChild('hoursSpan') private hoursSpanRef?: ElementRef<HTMLElement>;
  @ViewChild('minutesSpan') private minutesSpanRef?: ElementRef<HTMLElement>;

  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.generateTimeOptions();
  }

  private generateTimeOptions() {
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        const hh = h.toString().padStart(2, '0');
        const mm = m.toString().padStart(2, '0');
        this.timeOptions.push(`${hh}:${mm}`);
      }
    }
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  private get committedHours(): string {
    const v = this.time();
    return v ? v.split(':')[0] : '--';
  }

  private get committedMinutes(): string {
    const v = this.time();
    return v ? v.split(':')[1] : '--';
  }

  protected get hasValue(): boolean {
    return !!this.time();
  }

  protected hoursDisplay = computed(() => {
    const buf = this.digitBuffer();
    if (this.activeSegment() === 'hours') {
      return buf.length > 0 ? buf : this.committedHours;
    }
    return this.committedHours;
  });

  protected minutesDisplay = computed(() => {
    const buf = this.digitBuffer();
    if (this.activeSegment() === 'minutes') {
      return buf.length > 0 ? buf : this.committedMinutes;
    }
    return this.committedMinutes;
  });

  protected isSelected(option: string): boolean {
    return this.time() === option;
  }

  // ─── Edit activation ───────────────────────────────────────────────────────

  /** Called when clicking anywhere on the button — activates hours and opens dropdown */
  protected openWithEdit(event: MouseEvent) {
    event.stopPropagation();
    if (this.isOpen()) return; // already editing
    this.digitBuffer.set('');
    this.activeSegment.set('hours');
    this.isOpen.set(true);
    this.cdr.detectChanges();
    setTimeout(() => this.hoursSpanRef?.nativeElement.focus(), 0);
  }

  protected deactivate() {
    this.commitBuffer();
    this.activeSegment.set(null);
    this.isOpen.set(false);
    this.digitBuffer.set('');
    (document.activeElement as HTMLElement)?.blur();
  }

  protected selectOption(option: string) {
    this.time.set(option);
    this.activeSegment.set(null);
    this.isOpen.set(false);
    this.digitBuffer.set('');
    (document.activeElement as HTMLElement)?.blur();
  }

  protected clearValue(event: MouseEvent) {
    event.stopPropagation();
    this.time.set(null);
    this.activeSegment.set(null);
    this.isOpen.set(false);
    this.digitBuffer.set('');
    (document.activeElement as HTMLElement)?.blur();
  }

  // ─── Segment editing ───────────────────────────────────────────────────────

  protected focusSegment(segment: 'hours' | 'minutes', event: MouseEvent) {
    event.stopPropagation();
    if (this.activeSegment() !== null && this.activeSegment() !== segment) {
      this.commitBuffer();
    }
    this.digitBuffer.set('');
    this.activeSegment.set(segment);
    this.isOpen.set(true);
    this.cdr.detectChanges();
    setTimeout(() => {
      const ref = segment === 'hours' ? this.hoursSpanRef : this.minutesSpanRef;
      ref?.nativeElement.focus();
    }, 0);
  }

  private switchToSegment(segment: 'hours' | 'minutes') {
    this.commitBuffer();
    this.digitBuffer.set('');
    this.activeSegment.set(segment);
    this.isOpen.set(true);
    this.cdr.detectChanges();
    setTimeout(() => {
      if (segment === 'hours') {
        this.hoursSpanRef?.nativeElement.focus();
      } else {
        this.minutesSpanRef?.nativeElement.focus();
      }
    }, 0);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const host = this.triggerRef?.nativeElement?.closest('lib-time-dropdown');
    if (host && !host.contains(event.target as HTMLElement)) {
      this.deactivate();
    }
  }

  protected onSegmentKeydown(event: KeyboardEvent) {
    const segment = this.activeSegment();
    if (!segment) return;

    const key = event.key;

    if (key === 'Escape' || key === 'Enter') {
      this.deactivate();
      return;
    }

    if (key === 'Tab') {
      if (segment === 'hours' && !event.shiftKey) {
        event.preventDefault();
        this.switchToSegment('minutes');
        return;
      }
      if (segment === 'minutes' && event.shiftKey) {
        event.preventDefault();
        this.switchToSegment('hours');
        return;
      }
      this.deactivate();
      return;
    }

    if (key === 'ArrowRight' && segment === 'hours') {
      event.preventDefault();
      this.switchToSegment('minutes');
      return;
    }

    if (key === 'ArrowLeft' && segment === 'minutes') {
      event.preventDefault();
      this.switchToSegment('hours');
      return;
    }

    if (key === 'ArrowUp' || key === 'ArrowDown') {
      event.preventDefault();
      this.commitBuffer();
      this.digitBuffer.set('');
      this.adjustSegment(segment, key === 'ArrowUp' ? 1 : -1);
      return;
    }

    if (key === ':' && segment === 'hours') {
      event.preventDefault();
      this.switchToSegment('minutes');
      return;
    }

    if (/^\d$/.test(key)) {
      event.preventDefault();
      this.handleDigit(segment, parseInt(key, 10));
    }
  }

  private handleDigit(segment: 'hours' | 'minutes', digit: number) {
    const current = this.digitBuffer() + digit.toString();
    this.digitBuffer.set(current);

    if (segment === 'hours') {
      if (current.length === 1) {
        if (digit > 2) {
          this.applySegment('hours', digit);
          this.digitBuffer.set('');
          this.switchToSegment('minutes');
        }
      } else {
        const val = parseInt(current, 10);
        if (val <= 23) {
          this.applySegment('hours', val);
          this.digitBuffer.set('');
          this.switchToSegment('minutes');
        } else {
          this.digitBuffer.set(digit.toString());
          this.applySegment('hours', digit);
        }
      }
    } else {
      if (current.length === 1) {
        if (digit > 5) {
          this.applySegment('minutes', digit);
          this.digitBuffer.set('');
          // minutes done — deactivate
          this.deactivate();
        }
      } else {
        const val = parseInt(current, 10);
        if (val <= 59) {
          this.applySegment('minutes', val);
        } else {
          this.applySegment('minutes', digit);
        }
        this.digitBuffer.set('');
        // minutes done — deactivate
        this.deactivate();
      }
    }
  }

  private commitBuffer() {
    const seg = this.activeSegment();
    const buf = this.digitBuffer();
    if (!seg || buf.length === 0) return;
    const val = parseInt(buf, 10);
    if (!isNaN(val)) {
      this.applySegment(seg, val);
    }
  }

  private applySegment(segment: 'hours' | 'minutes', value: number) {
    const padded = value.toString().padStart(2, '0');
    const current = this.time() || '00:00';
    const parts = current.includes(':') ? current.split(':') : ['00', '00'];
    const h = segment === 'hours' ? padded : parts[0].padStart(2, '0');
    const m = segment === 'minutes' ? padded : parts[1].padStart(2, '0');
    const newVal = `${h}:${m}`;
    this.time.set(newVal);
  }

  private adjustSegment(segment: 'hours' | 'minutes', delta: number) {
    const current = this.time() || '00:00';
    const parts = current.includes(':') ? current.split(':') : ['00', '00'];
    let h = parseInt(parts[0], 10) || 0;
    let m = parseInt(parts[1], 10) || 0;

    if (segment === 'hours') {
      h = (h + delta + 24) % 24;
    } else {
      m = (m + delta + 60) % 60;
    }

    const newVal = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    this.time.set(newVal);
  }
}
