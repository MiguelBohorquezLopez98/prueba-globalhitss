import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent implements OnInit {
  form: FormGroup;
  loading = false;
  errorMsg = '';
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('sesionExpirada')) {
      this.errorMsg = 'Tu sesión expiró o dejó de ser válida. Inicia sesión nuevamente.';
    }
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMsg = '';

    const { email, password } = this.form.value;

    this.auth.login(email, password)
      .pipe(
        finalize(() => {
          this.loading = false;
          // Fuerza el repintado: la respuesta HTTP llega fuera del ciclo de
          // deteccion de cambios automatico, asi que sin esto el mensaje de
          // error / el fin del spinner no se ven hasta el proximo evento
          // que Angular sí escuche (p. ej. foco en un input).
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          if (!this.auth.isAdmin()) {
            this.errorMsg = 'Acceso denegado. Solo los Administradores pueden ingresar al módulo.';
            this.auth.clearSession();
            return;
          }
          this.router.navigate(['/usuarios']);
        },
        error: () => {
          this.errorMsg = 'Credenciales inválidas. Intente nuevamente.';
        },
      });
  }
}
