import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss'
})
export class LoginPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly submitError = signal<string | null>(null);
  readonly isSubmitting = signal(false);

  readonly form = this.fb.group({
    email: this.fb.control('', { validators: [Validators.required, Validators.email] }),
    password: this.fb.control('', { validators: [Validators.required] })
  });

  async onSubmit(): Promise<void> {
    this.submitError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    try {
      const ok = await this.auth.login(this.form.getRawValue());
      if (!ok) {
        this.submitError.set('Credenziali non valide.');
        return;
      }

      const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/users';
      await this.router.navigateByUrl(redirect);
    } catch {
      this.submitError.set('Login fallito. Controlla email/password e riprova.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}

