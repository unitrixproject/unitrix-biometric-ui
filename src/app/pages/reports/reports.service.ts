import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

export interface DailyReportEntry {
  employeeId: string;
  employeeName: string;
  status: string;
  checkInAt: string | null;
  checkOutAt: string | null;
}

export interface DailyReportSummary {
  present: number;
  absent: number;
  late: number;
  onLeave: number;
  halfDay: number;
}

export interface DailyReport {
  date: string;
  entries: DailyReportEntry[];
  summary: DailyReportSummary;
}

export interface MonthlyReportEntry {
  employeeId: string;
  employeeName: string;
  daysPresent: number;
  daysAbsent: number;
  daysLate: number;
  totalOvertimeMinutes: number;
}

export interface MonthlyReport {
  year: number;
  month: number;
  entries: MonthlyReportEntry[];
}

export interface LateAbsentEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  status: string;
  checkInAt: string | null;
  checkOutAt: string | null;
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  constructor(private readonly http: HttpClient) {}

  daily(date: string): Promise<DailyReport> {
    return firstValueFrom(
      this.http.get<DailyReport>(`${API_BASE_URL}/reports/daily`, { params: { date } }),
    );
  }

  monthly(year: number, month: number): Promise<MonthlyReport> {
    return firstValueFrom(
      this.http.get<MonthlyReport>(`${API_BASE_URL}/reports/monthly`, {
        params: { year: String(year), month: String(month) },
      }),
    );
  }

  lateAbsent(startDate: string, endDate: string): Promise<LateAbsentEntry[]> {
    return firstValueFrom(
      this.http.get<LateAbsentEntry[]>(`${API_BASE_URL}/reports/late-absent`, {
        params: { startDate, endDate },
      }),
    );
  }
}
