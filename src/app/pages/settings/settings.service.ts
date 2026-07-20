import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../../core/api.config';

export interface CompanyProfile {
  id: string;
  name: string;
  slug: string;
  brandingLogoUrl: string | null;
  brandingPrimaryColor: string;
}

export interface CompanyProfilePayload {
  name?: string;
  brandingLogoUrl?: string;
  brandingPrimaryColor?: string;
}

export interface CompanySettings {
  workingHoursStart: string;
  workingHoursEnd: string;
  lateGraceMinutes: number;
  weekendDays: number[];
  defaultLanguage: string;
  timezone: string;
  faceVerificationEnabled: boolean;
  gpsVerificationEnabled: boolean;
  selfieCaptureEnabled: boolean;
  breakTrackingEnabled: boolean;
}

export type CompanySettingsPayload = Partial<CompanySettings>;

@Injectable({ providedIn: 'root' })
export class SettingsService {
  constructor(private readonly http: HttpClient) {}

  getProfile(): Promise<CompanyProfile> {
    return firstValueFrom(this.http.get<CompanyProfile>(`${API_BASE_URL}/companies/me`));
  }

  updateProfile(payload: CompanyProfilePayload): Promise<CompanyProfile> {
    return firstValueFrom(this.http.patch<CompanyProfile>(`${API_BASE_URL}/companies/me`, payload));
  }

  getSettings(): Promise<CompanySettings> {
    return firstValueFrom(this.http.get<CompanySettings>(`${API_BASE_URL}/companies/me/settings`));
  }

  updateSettings(payload: CompanySettingsPayload): Promise<CompanySettings> {
    return firstValueFrom(
      this.http.patch<CompanySettings>(`${API_BASE_URL}/companies/me/settings`, payload),
    );
  }
}
