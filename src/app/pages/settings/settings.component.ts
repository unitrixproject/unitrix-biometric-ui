import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../core/auth.service';
import { ThemeService } from '../../core/theme.service';
import {
  CompanyProfile,
  CompanyProfilePayload,
  CompanySettings,
  CompanySettingsPayload,
  SettingsService,
} from './settings.service';

export const WEEKDAYS: { value: number; label: string }[] = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
];

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent implements OnInit {
  readonly weekdays = WEEKDAYS;

  readonly loading = signal(true);
  readonly savingProfile = signal(false);
  readonly savingSettings = signal(false);

  profileForm: CompanyProfilePayload = {};
  settingsForm: CompanySettings = {
    workingHoursStart: '09:00',
    workingHoursEnd: '18:00',
    lateGraceMinutes: 10,
    weekendDays: [0, 6],
    defaultLanguage: 'en',
    timezone: 'Asia/Kolkata',
    faceVerificationEnabled: true,
    gpsVerificationEnabled: true,
    selfieCaptureEnabled: true,
    breakTrackingEnabled: true,
  };
  weekendDaysSet = new Set<number>([0, 6]);

  constructor(
    private readonly settingsService: SettingsService,
    protected readonly auth: AuthService,
    private readonly themeService: ThemeService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.loading.set(true);
    try {
      const [profile, settings] = await Promise.all([
        this.settingsService.getProfile(),
        this.settingsService.getSettings(),
      ]);
      this.setProfileForm(profile);
      this.setSettingsForm(settings);
    } finally {
      this.loading.set(false);
    }
  }

  private setProfileForm(profile: CompanyProfile): void {
    this.profileForm = {
      name: profile.name,
      brandingLogoUrl: profile.brandingLogoUrl ?? '',
      brandingPrimaryColor: profile.brandingPrimaryColor,
    };
  }

  private setSettingsForm(settings: CompanySettings): void {
    this.settingsForm = {
      ...settings,
      workingHoursStart: settings.workingHoursStart.slice(0, 5),
      workingHoursEnd: settings.workingHoursEnd.slice(0, 5),
    };
    this.weekendDaysSet = new Set(settings.weekendDays);
  }

  toggleWeekendDay(day: number): void {
    if (this.weekendDaysSet.has(day)) {
      this.weekendDaysSet.delete(day);
    } else {
      this.weekendDaysSet.add(day);
    }
  }

  async submitProfileForm(): Promise<void> {
    this.savingProfile.set(true);
    try {
      const updated = await this.settingsService.updateProfile(this.profileForm);
      this.setProfileForm(updated);
      await this.themeService.loadAndApplyBranding();
    } finally {
      this.savingProfile.set(false);
    }
  }

  async submitSettingsForm(): Promise<void> {
    this.savingSettings.set(true);
    try {
      const payload: CompanySettingsPayload = {
        ...this.settingsForm,
        weekendDays: Array.from(this.weekendDaysSet).sort(),
      };
      const updated = await this.settingsService.updateSettings(payload);
      this.setSettingsForm(updated);
    } finally {
      this.savingSettings.set(false);
    }
  }
}
