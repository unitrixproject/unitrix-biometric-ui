import { HttpClient } from '@angular/common/http';
import { SlicePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

interface DailyReportEntry {
  employeeId: string;
  employeeName: string;
  status: string;
  checkInAt: string | null;
  checkOutAt: string | null;
}

interface DailyReport {
  date: string;
  summary: { present: number; absent: number; late: number; onLeave: number; halfDay?: number };
  entries: DailyReportEntry[];
}

interface EmployeeListResponse {
  total: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TranslatePipe, SlicePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  readonly loading = signal(true);
  readonly totalEmployees = signal(0);
  readonly report = signal<DailyReport | null>(null);

  constructor(private readonly http: HttpClient) {}

  async ngOnInit(): Promise<void> {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const [report, employees] = await Promise.all([
        firstValueFrom(
          this.http.get<DailyReport>(`${API_BASE_URL}/reports/daily`, { params: { date: today } }),
        ),
        firstValueFrom(
          this.http.get<EmployeeListResponse>(`${API_BASE_URL}/employees`, {
            params: { limit: '1' },
          }),
        ),
      ]);
      this.report.set(report);
      this.totalEmployees.set(employees.total);
    } finally {
      this.loading.set(false);
    }
  }

  get recentEntries(): DailyReportEntry[] {
    return (this.report()?.entries ?? []).filter((e) => e.checkInAt).slice(0, 8);
  }
}
