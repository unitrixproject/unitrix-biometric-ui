import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

export interface AttendanceRecord {
  id: string;
  companyId: string;
  employeeId: string;
  date: string;
  shiftId: string | null;
  checkInAt: string | null;
  checkInMethod: string | null;
  checkOutAt: string | null;
  checkOutMethod: string | null;
  status: string;
  overtimeMinutes: number;
  isManualCorrection: boolean;
  correctedBy: string | null;
  correctionReason: string | null;
  createdAt: string;
}

export interface AttendanceShift {
  id: string;
  name: string;
}

export interface ManualAttendancePayload {
  employeeId: string;
  date: string;
  shiftId?: string;
  checkInAt?: string;
  checkOutAt?: string;
  status: string;
  correctionReason?: string;
}

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  constructor(private readonly http: HttpClient) {}

  list(params: {
    date?: string;
    employeeId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<AttendanceRecord[]> {
    const query: Record<string, string> = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        query[key] = String(value);
      }
    }
    return firstValueFrom(
      this.http.get<AttendanceRecord[]>(`${API_BASE_URL}/attendance`, { params: query }),
    );
  }

  manualCorrection(payload: ManualAttendancePayload): Promise<AttendanceRecord> {
    return firstValueFrom(
      this.http.post<AttendanceRecord>(`${API_BASE_URL}/attendance/manual`, payload),
    );
  }

  listShifts(): Promise<AttendanceShift[]> {
    return firstValueFrom(this.http.get<AttendanceShift[]>(`${API_BASE_URL}/shifts`));
  }
}
