import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

export interface Designation {
  id: string;
  name: string;
}

export interface DesignationPayload {
  name: string;
}

@Injectable({ providedIn: 'root' })
export class DesignationsService {
  constructor(private readonly http: HttpClient) {}

  list(): Promise<Designation[]> {
    return firstValueFrom(this.http.get<Designation[]>(`${API_BASE_URL}/designations`));
  }

  create(payload: DesignationPayload): Promise<Designation> {
    return firstValueFrom(this.http.post<Designation>(`${API_BASE_URL}/designations`, payload));
  }

  update(id: string, payload: DesignationPayload): Promise<Designation> {
    return firstValueFrom(this.http.patch<Designation>(`${API_BASE_URL}/designations/${id}`, payload));
  }

  delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${API_BASE_URL}/designations/${id}`));
  }
}
