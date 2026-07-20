import { SlicePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../core/auth.service';
import {
  DailyReport,
  LateAbsentEntry,
  MonthlyReport,
  ReportsService,
} from './reports.service';

type ReportView = 'daily' | 'monthly' | 'lateAbsent';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [FormsModule, TranslatePipe, SlicePipe],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
})
export class ReportsComponent implements OnInit {
  readonly view = signal<ReportView>('daily');
  readonly loading = signal(true);

  readonly dailyReport = signal<DailyReport | null>(null);
  readonly monthlyReport = signal<MonthlyReport | null>(null);
  readonly lateAbsentEntries = signal<LateAbsentEntry[]>([]);

  readonly monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);

  dailyDate = todayIso();
  monthlyYear = new Date().getFullYear();
  monthlyMonth = new Date().getMonth() + 1;
  lateAbsentStart = daysAgoIso(30);
  lateAbsentEnd = todayIso();

  constructor(protected readonly auth: AuthService, private readonly reportsService: ReportsService) {}

  async ngOnInit(): Promise<void> {
    if (!this.auth.hasPermission('reports.view')) {
      return;
    }
    await this.loadDaily();
  }

  async setView(view: ReportView): Promise<void> {
    this.view.set(view);
    if (view === 'daily' && !this.dailyReport()) {
      await this.loadDaily();
    } else if (view === 'monthly' && !this.monthlyReport()) {
      await this.loadMonthly();
    } else if (view === 'lateAbsent' && this.lateAbsentEntries().length === 0) {
      await this.loadLateAbsent();
    }
  }

  async loadDaily(): Promise<void> {
    this.loading.set(true);
    try {
      this.dailyReport.set(await this.reportsService.daily(this.dailyDate));
    } finally {
      this.loading.set(false);
    }
  }

  async loadMonthly(): Promise<void> {
    this.loading.set(true);
    try {
      this.monthlyReport.set(await this.reportsService.monthly(this.monthlyYear, this.monthlyMonth));
    } finally {
      this.loading.set(false);
    }
  }

  async loadLateAbsent(): Promise<void> {
    this.loading.set(true);
    try {
      this.lateAbsentEntries.set(
        await this.reportsService.lateAbsent(this.lateAbsentStart, this.lateAbsentEnd),
      );
    } finally {
      this.loading.set(false);
    }
  }
}
