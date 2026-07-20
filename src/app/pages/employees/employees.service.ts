import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  email: string | null;
  phone: string | null;
  departmentId: string | null;
  designationId: string | null;
  departmentName: string | null;
  designationName: string | null;
  photoUrl: string | null;
  status: string;
  dateOfJoining: string | null;
}

export interface EmployeeListResponse {
  items: Employee[];
  total: number;
  limit: number;
  offset: number;
}

export interface Lookup {
  id: string;
  name: string;
}

export interface EmployeeCreatePayload {
  name: string;
  email?: string;
  phone?: string;
  departmentId?: string;
  designationId?: string;
  photoUrl?: string;
  dateOfJoining?: string;
}

@Injectable({ providedIn: 'root' })
export class EmployeesService {
  constructor(private readonly http: HttpClient) {}

  list(params: {
    search?: string;
    departmentId?: string;
    designationId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<EmployeeListResponse> {
    const query: Record<string, string> = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        query[key] = String(value);
      }
    }
    return firstValueFrom(
      this.http.get<EmployeeListResponse>(`${API_BASE_URL}/employees`, { params: query }),
    );
  }

  create(payload: EmployeeCreatePayload): Promise<Employee> {
    return firstValueFrom(this.http.post<Employee>(`${API_BASE_URL}/employees`, payload));
  }

  update(id: string, payload: Partial<EmployeeCreatePayload & { status: string }>): Promise<Employee> {
    return firstValueFrom(this.http.patch<Employee>(`${API_BASE_URL}/employees/${id}`, payload));
  }

  deactivate(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${API_BASE_URL}/employees/${id}`));
  }

  listDepartments(): Promise<Lookup[]> {
    return firstValueFrom(this.http.get<Lookup[]>(`${API_BASE_URL}/departments`));
  }

  listDesignations(): Promise<Lookup[]> {
    return firstValueFrom(this.http.get<Lookup[]>(`${API_BASE_URL}/designations`));
  }
}
