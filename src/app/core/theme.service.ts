import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from './api.config';

interface CompanyProfile {
  id: string;
  name: string;
  slug: string;
  brandingLogoUrl: string | null;
  brandingPrimaryColor: string;
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly company = signal<CompanyProfile | null>(null);

  constructor(private readonly http: HttpClient) {}

  async loadAndApplyBranding(): Promise<void> {
    try {
      const company = await firstValueFrom(
        this.http.get<CompanyProfile>(`${API_BASE_URL}/companies/me`),
      );
      this.company.set(company);
      document.documentElement.style.setProperty('--brand-primary', company.brandingPrimaryColor);
    } catch {
      // Branding is cosmetic - fall back to the default palette on failure.
    }
  }

  reset(): void {
    this.company.set(null);
    document.documentElement.style.removeProperty('--brand-primary');
  }
}
