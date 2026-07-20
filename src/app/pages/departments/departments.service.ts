import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

export interface Department {
  id: string;
  name: string;
}

export interface DepartmentPayload {
  name: string;
}

@Injectable({ providedIn: 'root' })
export class DepartmentsService {
  constructor(private readonly http: HttpClient) {}

  list(): Promise<Department[]> {
    return firstValueFrom(this.http.get<Department[]>(`${API_BASE_URL}/departments`));
  }

  create(payload: DepartmentPayload): Promise<Department> {
    return firstValueFrom(this.http.post<Department>(`${API_BASE_URL}/departments`, payload));
  }

  update(id: string, payload: DepartmentPayload): Promise<Department> {
    return firstValueFrom(this.http.patch<Department>(`${API_BASE_URL}/departments/${id}`, payload));
  }

  delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${API_BASE_URL}/departments/${id}`));
  }
}
