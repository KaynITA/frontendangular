import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.html',
  styleUrl: './register-page.scss'
})
export class RegisterPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly isSubmitting = signal(false);
  readonly submitError = signal<string | null>(null);
  readonly privacyContracts = [
    { value: 1, label: 'Base privacy contract' },
    { value: 2, label: 'Advanced privacy contract' },
    { value: 3, label: 'Enterprise privacy contract' }
  ] as const;

  readonly form = this.fb.group({
    name: this.fb.control('', { validators: [Validators.required] }),
    surname: this.fb.control('', { validators: [Validators.required] }),
    email: this.fb.control('', { validators: [Validators.required, Validators.email] }),
    password: this.fb.control('', { validators: [Validators.required, Validators.minLength(6)] }),
    privacy_level: this.fb.control('1', { validators: [Validators.required] })
  });

  async onSubmit(): Promise<void> {
    this.submitError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    try {
      const raw = this.form.getRawValue();
      const privacyLevel = Number(raw.privacy_level);

      if (!Number.isInteger(privacyLevel)) {
        this.submitError.set('Seleziona un contratto privacy valido.');
        return;
      }

      await this.auth.register({
        ...raw,
        privacy_level: privacyLevel
      });
      await this.router.navigateByUrl('/login');
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.error?.detail) {
        this.submitError.set(JSON.stringify(error.error.detail));
      } else {
        this.submitError.set('Registrazione fallita. Verifica i dati e riprova.');
      }
    } finally {
      this.isSubmitting.set(false);
    }
  }
}

