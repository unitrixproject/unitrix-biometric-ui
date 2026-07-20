import { SlicePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../core/auth.service';
import { Employee, EmployeesService } from '../employees/employees.service';
import {
  AttendanceRecord,
  AttendanceService,
  AttendanceShift,
  ManualAttendancePayload,
} from './attendance.service';

interface CorrectionForm {
  employeeId: string;
  date: string;
  shiftId: string;
  checkInAt: string;
  checkOutAt: string;
  status: string;
  correctionReason: string;
}

function toDatetimeLocal(value: string | null): string {
  return value ? value.slice(0, 16) : '';
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [FormsModule, TranslatePipe, SlicePipe],
  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss',
})
export class AttendanceComponent implements OnInit {
  readonly employees = signal<Employee[]>([]);
  readonly shifts = signal<AttendanceShift[]>([]);
  readonly records = signal<AttendanceRecord[]>([]);
  readonly loading = signal(true);
  readonly showEditForm = signal(false);

  selectedDate = todayIso();
  employeeFilter = '';

  editingRecord: AttendanceRecord | null = null;
  form: CorrectionForm = this.emptyForm();

  constructor(
    private readonly attendanceService: AttendanceService,
    private readonly employeesService: EmployeesService,
    protected readonly auth: AuthService,
  ) {}

  async ngOnInit(): Promise<void> {
    if (!this.auth.hasPermission('attendance.view')) {
      return;
    }
    await Promise.all([this.loadEmployees(), this.loadShifts()]);
    await this.reload();
  }

  async loadEmployees(): Promise<void> {
    const result = await this.employeesService.list({ limit: 200 });
    this.employees.set(result.items);
  }

  async loadShifts(): Promise<void> {
    const shifts = await this.attendanceService.listShifts();
    this.shifts.set(shifts);
  }

  async reload(): Promise<void> {
    this.loading.set(true);
    try {
      const records = await this.attendanceService.list({
        date: this.selectedDate,
        employeeId: this.employeeFilter,
        limit: 200,
      });
      this.records.set(records);
    } finally {
      this.loading.set(false);
    }
  }

  employeeName(employeeId: string): string {
    return this.employees().find((e) => e.id === employeeId)?.name ?? employeeId;
  }

  shiftName(shiftId: string | null): string {
    if (!shiftId) {
      return '—';
    }
    return this.shifts().find((s) => s.id === shiftId)?.name ?? '—';
  }

  openAddForm(): void {
    this.editingRecord = null;
    this.form = this.emptyForm();
    this.showEditForm.set(true);
  }

  openEditForm(record: AttendanceRecord): void {
    this.editingRecord = record;
    this.form = {
      employeeId: record.employeeId,
      date: record.date,
      shiftId: record.shiftId ?? '',
      checkInAt: toDatetimeLocal(record.checkInAt),
      checkOutAt: toDatetimeLocal(record.checkOutAt),
      status: record.status,
      correctionReason: record.correctionReason ?? '',
    };
    this.showEditForm.set(true);
  }

  closeEditForm(): void {
    this.showEditForm.set(false);
  }

  async submitEdit(): Promise<void> {
    if (!this.form.employeeId || !this.form.date || !this.form.status) {
      return;
    }
    const payload: ManualAttendancePayload = {
      employeeId: this.form.employeeId,
      date: this.form.date,
      status: this.form.status,
    };
    if (this.form.shiftId) {
      payload.shiftId = this.form.shiftId;
    }
    if (this.form.checkInAt) {
      payload.checkInAt = this.form.checkInAt;
    }
    if (this.form.checkOutAt) {
      payload.checkOutAt = this.form.checkOutAt;
    }
    if (this.form.correctionReason) {
      payload.correctionReason = this.form.correctionReason;
    }
    await this.attendanceService.manualCorrection(payload);
    this.showEditForm.set(false);
    await this.reload();
  }

  private emptyForm(): CorrectionForm {
    return {
      employeeId: this.employeeFilter || (this.employees()[0]?.id ?? ''),
      date: this.selectedDate,
      shiftId: '',
      checkInAt: '',
      checkOutAt: '',
      status: 'present',
      correctionReason: '',
    };
  }
}
