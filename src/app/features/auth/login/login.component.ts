import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, PasswordModule, ButtonModule],
  template: `
    <div class="login-shell">
      <p-card styleClass="login-card">
        <div class="brand-stack">
          <div class="brand-mark">
            <img src="/eh.png" alt="El Halcón Ferretería" class="brand-logo" />
          </div>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="submit()" class="login-form">
          <div class="field-group">
            <label for="usuario" class="field-label">Usuario</label>
            <input
              id="usuario"
              pInputText
              formControlName="usuario"
              placeholder="Ingresá tu usuario"
              autocomplete="username"
              class="w-full"
            />
            @if (showFieldError('usuario')) {
              <small class="field-error">El usuario es obligatorio.</small>
            }
          </div>

          <div class="field-group">
            <label for="clave" class="field-label">Contraseña</label>
            <p-password
              inputId="clave"
              formControlName="clave"
              placeholder="Ingresá tu contraseña"
              [feedback]="false"
              [toggleMask]="true"
              styleClass="w-full"
              inputStyleClass="w-full"
              autocomplete="current-password"
            />
            @if (showFieldError('clave')) {
              <small class="field-error">La contraseña es obligatoria.</small>
            }
          </div>

          <div class="field-group">
            <div class="captcha-header">
              <label class="field-label">Verificación</label>
              <button
                pButton
                type="button"
                icon="pi pi-refresh"
                [text]="true"
                [rounded]="true"
                severity="secondary"
                size="small"
                [loading]="captchaLoading()"
                (click)="recargarCaptcha()"
              ></button>
            </div>

            @if (captchaImagen()) {
              <div class="captcha-frame">
                <img [src]="captchaImagen()" alt="Código de verificación" class="captcha-image" />
              </div>
            } @else {
              <div class="captcha-frame captcha-skeleton">
                <i class="pi pi-spin pi-spinner"></i>
              </div>
            }

            <input
              id="captchaRespuesta"
              pInputText
              formControlName="captcha_respuesta"
              placeholder="Escribí el código de la imagen"
              autocomplete="off"
              class="w-full"
            />
            @if (showFieldError('captcha_respuesta')) {
              <small class="field-error">El código es obligatorio.</small>
            }
          </div>

          <button
            pButton
            type="submit"
            label="Iniciar sesión"
            icon="pi pi-arrow-right"
            iconPos="right"
            [loading]="loading()"
            styleClass="w-full login-submit"
          ></button>
        </form>
      </p-card>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }

      .login-shell {
        position: relative;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem 1rem;
        overflow: hidden;
        background:
          linear-gradient(180deg, #0b2fbf 0%, #072ac8 42%, #05229f 100%);
      }

      :host ::ng-deep .login-card {
        width: min(100%, 24rem);
        border-radius: 1.75rem;
        border: 1px solid rgba(255, 255, 255, 0.72);
        box-shadow: 0 28px 60px rgba(2, 11, 58, 0.3);
        backdrop-filter: blur(8px);
      }

      :host ::ng-deep .login-card .p-card-body {
        padding: 0;
      }

      :host ::ng-deep .login-card .p-card-content {
        padding: 0;
      }

      .brand-stack {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.75rem;
        padding: 2rem 2rem 1.25rem;
        text-align: center;
      }

      .brand-mark {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 8.25rem;
        height: 8.25rem;
        padding: 0;
      }

      .brand-logo {
        display: block;
        width: 100%;
        height: auto;
      }

      .login-form {
        display: flex;
        flex-direction: column;
        gap: 1.3rem;
        padding: 0 2rem 2rem;
      }

      .field-group {
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
      }

      .field-label {
        font-weight: 700;
        color: #163061;
      }

      .field-error {
        color: #d32f2f;
      }

      .captcha-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .captcha-frame {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 5.9rem;
        padding: 0.35rem;
        border: 1px solid rgba(7, 42, 200, 0.12);
        border-radius: 1rem;
        background:
          linear-gradient(180deg, rgba(245, 247, 255, 0.94), rgba(238, 241, 255, 0.9)),
          #ffffff;
        overflow: hidden;
      }

      .captcha-image {
        display: block;
        width: 100%;
        height: auto;
        border-radius: 0.8rem;
      }

      .captcha-skeleton {
        color: #7f92c3;
        font-size: 1.3rem;
      }

      :host ::ng-deep .login-submit {
        margin-top: 0.4rem;
        border-radius: 0.95rem;
        font-weight: 700;
        box-shadow: 0 14px 28px rgba(216, 87, 42, 0.28);
      }

      @media (max-width: 640px) {
        .brand-stack {
          padding: 1.7rem 1.5rem 1rem;
        }

        .login-form {
          padding: 0 1.5rem 1.5rem;
        }
      }
    `,
  ],
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly captchaLoading = signal(false);
  protected readonly captchaToken = signal<string | null>(null);
  protected readonly captchaImagen = signal<string | null>(null);

  protected readonly loginForm = this.fb.nonNullable.group({
    usuario: ['', Validators.required],
    clave: ['', Validators.required],
    captcha_respuesta: ['', Validators.required],
  });

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      void this.router.navigateByUrl('/');
      return;
    }

    this.cargarCaptcha();
  }

  protected recargarCaptcha(): void {
    this.loginForm.controls.captcha_respuesta.reset('');
    this.loginForm.controls.captcha_respuesta.markAsUntouched();
    this.cargarCaptcha();
  }

  protected submit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { usuario, clave, captcha_respuesta } = this.loginForm.getRawValue();
    const token = this.captchaToken();

    if (!token) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Esperá un momento',
        detail: 'Todavía estamos cargando la verificación.',
      });
      return;
    }

    this.loading.set(true);
    this.authService
      .login({
        usuario: usuario.trim(),
        clave,
        captcha_token: token,
        captcha_respuesta: captcha_respuesta.trim().toLowerCase(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl('/'),
        error: (error: unknown) => this.handleError(error),
      });
  }

  protected showFieldError(controlName: 'usuario' | 'clave' | 'captcha_respuesta'): boolean {
    const control = this.loginForm.controls[controlName];
    return control.invalid && control.touched;
  }

  private cargarCaptcha(): void {
    this.captchaLoading.set(true);
    this.authService
      .getCaptcha()
      .pipe(finalize(() => this.captchaLoading.set(false)))
      .subscribe({
        next: ({ captcha_token, captcha_imagen }) => {
          this.captchaToken.set(captcha_token);
          this.captchaImagen.set(captcha_imagen);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo cargar la verificación.',
          });
        },
      });
  }

  private handleError(error: unknown): void {
    if (error instanceof HttpErrorResponse && error.status === 422) {
      this.messageService.add({
        severity: 'error',
        summary: 'Código incorrecto',
        detail: 'El código de verificación no coincide. Intentá de nuevo.',
      });
      this.recargarCaptcha();
      return;
    }

    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.messageService.add({
        severity: 'error',
        summary: 'Acceso denegado',
        detail: 'Usuario o contraseña incorrectos.',
      });
      this.recargarCaptcha();
      return;
    }

    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No fue posible iniciar sesión.',
    });
  }
}
