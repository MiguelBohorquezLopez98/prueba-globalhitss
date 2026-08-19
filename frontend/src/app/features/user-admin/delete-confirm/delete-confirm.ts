import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import Swal from 'sweetalert2';

import { User } from '../../../models/user.model';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-delete-confirm',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  template: `
    <div class="cdialog">
      @if (loading) {
        <div class="dialog-loading-overlay">
          <mat-spinner diameter="60" />
        </div>
      }
      <p class="cdialog__message">¿Está seguro de eliminar el usuario seleccionado?</p>
      <div class="cdialog__actions">
        <button class="cdialog__btn cdialog__btn--accept" (click)="confirm()" [disabled]="loading">
          Aceptar
        </button>
        <button class="cdialog__btn cdialog__btn--cancel" (click)="cancel()" [disabled]="loading">
          Cancelar
        </button>
      </div>
    </div>
  `,
})
export class DeleteConfirmComponent {
  loading = false;

  constructor(
    private dialogRef: MatDialogRef<DeleteConfirmComponent>,
    private userSvc: UserService,
    @Inject(MAT_DIALOG_DATA) private user: User,
    private cdr: ChangeDetectorRef
  ) {}

  confirm(): void {
    this.loading = true;
    this.dialogRef.disableClose = true;

    this.userSvc.delete(this.user.id).subscribe({
      next: () => this.dialogRef.close(true),
      error: err => {
        this.loading = false;
        this.dialogRef.disableClose = false;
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
    this.dialogRef.close(false);
  }
}
