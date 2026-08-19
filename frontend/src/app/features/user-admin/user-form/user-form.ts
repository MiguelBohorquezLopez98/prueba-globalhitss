import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import Swal from 'sweetalert2';

import { Departamento } from '../../../models/departamento.model';
import { Cargo } from '../../../models/cargo.model';
import { User } from '../../../models/user.model';
import { UserService } from '../../../core/services/user.service';

export interface UserFormData {
  user?: User;
  departamentos: Departamento[];
}

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
  ],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserFormComponent implements OnInit {
  form!: FormGroup;
  isEdit: boolean;
  loading = false;
  filteredCargos: Cargo[] = [];

  constructor(
    private fb: FormBuilder,
    private userSvc: UserService,
    public dialogRef: MatDialogRef<UserFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UserFormData,
    private cdr: ChangeDetectorRef
  ) {
    this.isEdit = !!data.user;
  }

  private static readonly NAME_PATTERN = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;

  ngOnInit(): void {
    const u = this.data.user;
    const nameV = [Validators.required, Validators.pattern(UserFormComponent.NAME_PATTERN)];
    const nameOpt = [Validators.pattern(UserFormComponent.NAME_PATTERN)];

    this.form = this.fb.group({
      idDepartamento:  [u?.idDepartamento ?? null, Validators.required],
      idCargo:         [{ value: u?.idCargo ?? null, disabled: !u?.idDepartamento }, Validators.required],
      usuario:         [u?.usuario ?? '', Validators.required],
      email:           [u?.email ?? '', [Validators.required, Validators.email]],
      primerNombre:    [u?.primerNombre ?? '', nameV],
      segundoNombre:   [u?.segundoNombre ?? '', nameOpt],
      primerApellido:  [u?.primerApellido ?? '', nameV],
      segundoApellido: [u?.segundoApellido ?? '', nameOpt],
      password:        ['', this.isEdit ? [] : [Validators.required, Validators.minLength(6)]],
    });

    this.updateCargos(u?.idDepartamento ?? null);

    this.form.get('idDepartamento')!.valueChanges.subscribe(depId => {
      this.form.get('idCargo')!.setValue(null);
      this.updateCargos(depId);
    });
  }

  private updateCargos(depId: number | null): void {
    const dep = this.data.departamentos.find(d => d.id === depId);
    this.filteredCargos = dep?.cargos ?? [];
    const cargoCtrl = this.form.get('idCargo')!;
    this.filteredCargos.length ? cargoCtrl.enable() : cargoCtrl.disable();
  }

  onNameInput(controlName: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const clean = input.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g, '');
    if (clean !== input.value) {
      input.value = clean;
      this.form.get(controlName)?.setValue(clean, { emitEvent: false });
    }
  }

  submit(): void {
    if (this.form.invalid || this.loading) return;

    const value = { ...this.form.value };
    if (!value.password) delete value.password;

    this.loading = true;
    this.dialogRef.disableClose = true;

    const request$ = this.isEdit
      ? this.userSvc.update(this.data.user!.id, value)
      : this.userSvc.create(value);

    request$.subscribe({
      next: res => {
        this.dialogRef.close(res.data);
      },
      error: err => {
        this.loading = false;
        this.dialogRef.disableClose = false;
        // La respuesta HTTP llega fuera del ciclo automatico de deteccion de
        // cambios: sin esto el spinner queda visible hasta el proximo evento
        // que Angular escuche (ver el mismo fix en login.ts).
        this.cdr.detectChanges();
        const msg = err?.error?.message ?? 'Ocurrió un error. Intente nuevamente.';
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: msg,
          confirmButtonText: 'Cerrar',
          confirmButtonColor: '#006ab2',
        });
      },
    });
  }

  cancel(): void {
    if (this.loading) return;
    this.dialogRef.close(null);
  }
}
