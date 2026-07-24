import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthError, AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  email = '';
  password = '';
  mfaCode = '';

  readonly mfaRequired = signal(false);
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  private mfaToken = '';

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  async submit(): Promise<void> {
    this.errorMessage.set('');
    this.loading.set(true);
    try {
      const response = await this.auth.login(this.email, this.password);
      if (response.mfaRequired && response.mfaToken) {
        this.mfaToken = response.mfaToken;
        this.mfaRequired.set(true);
      } else {
        await this.afterLogin();
      }
    } catch (error) {
      this.errorMessage.set(this.messageForError(error));
    } finally {
      this.loading.set(false);
    }
  }

  async submitMfa(): Promise<void> {
    this.errorMessage.set('');
    this.loading.set(true);
    try {
      await this.auth.verifyMfa(this.mfaToken, this.mfaCode);
      await this.afterLogin();
    } catch (error) {
      this.errorMessage.set(this.messageForError(error));
    } finally {
      this.loading.set(false);
    }
  }

  private messageForError(error: unknown): string {
    if (error instanceof AuthError) {
      if (error.kind === 'network') {
        return 'login.networkError';
      }
      if (error.kind === 'server') {
        return 'login.serverError';
      }
    }
    return 'login.error';
  }

  private async afterLogin(): Promise<void> {
    await this.auth.loadMe();
    await this.router.navigateByUrl('/dashboard');
  }
}
