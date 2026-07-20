import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { AuthService } from '../../core/auth.service';
import { ThemeService } from '../../core/theme.service';
import { ThemeModeService } from '../../core/theme-mode.service';

interface NavItem {
  path: string;
  labelKey: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { path: 'dashboard', labelKey: 'nav.dashboard', icon: '🏠' },
  { path: 'employees', labelKey: 'nav.employees', icon: '👥' },
  { path: 'departments', labelKey: 'nav.departments', icon: '🏢' },
  { path: 'designations', labelKey: 'nav.designations', icon: '🏷️' },
  { path: 'attendance', labelKey: 'nav.attendance', icon: '🕒' },
  { path: 'reports', labelKey: 'nav.reports', icon: '📊' },
  { path: 'roles', labelKey: 'nav.roles', icon: '🔐' },
  { path: 'locations', labelKey: 'nav.locations', icon: '📍' },
  { path: 'settings', labelKey: 'nav.settings', icon: '⚙️' },
];

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent implements OnInit {
  readonly navItems = NAV_ITEMS;
  readonly languages = ['en', 'hi', 'ta'];

  constructor(
    protected readonly auth: AuthService,
    protected readonly theme: ThemeService,
    protected readonly themeMode: ThemeModeService,
    private readonly translate: TranslateService,
    private readonly router: Router,
  ) {}

  async ngOnInit(): Promise<void> {
    if (!this.auth.currentUser()) {
      await this.auth.loadMe();
    }
    await this.theme.loadAndApplyBranding();
  }

  useLanguage(lang: string): void {
    this.translate.use(lang);
  }

  logout(): void {
    this.auth.logout();
    this.theme.reset();
    this.router.navigateByUrl('/login');
  }
}
