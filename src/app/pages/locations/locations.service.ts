import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

export interface Location {
  id: string;
  companyId: string;
  name: string;
  address: string | null;
  lat: number;
  lng: number;
  radiusMeters: number;
  allowsRemote: boolean;
  createdAt: string;
}

export interface LocationPayload {
  name: string;
  address?: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  allowsRemote: boolean;
}

@Injectable({ providedIn: 'root' })
export class LocationsService {
  constructor(private readonly http: HttpClient) {}

  list(): Promise<Location[]> {
    return firstValueFrom(this.http.get<Location[]>(`${API_BASE_URL}/locations`));
  }

  create(payload: LocationPayload): Promise<Location> {
    return firstValueFrom(this.http.post<Location>(`${API_BASE_URL}/locations`, payload));
  }

  update(id: string, payload: Partial<LocationPayload>): Promise<Location> {
    return firstValueFrom(this.http.patch<Location>(`${API_BASE_URL}/locations/${id}`, payload));
  }

  delete(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${API_BASE_URL}/locations/${id}`));
  }
}
