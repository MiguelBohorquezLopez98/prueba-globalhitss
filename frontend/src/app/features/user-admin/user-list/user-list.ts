import { Component, OnInit, signal, computed, effect, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';

import { UserService } from '../../../core/services/user.service';
import { DepartamentoService } from '../../../core/services/departamento.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../models/user.model';
import { Departamento } from '../../../models/departamento.model';
import { Cargo } from '../../../models/cargo.model';
import { UserFormComponent } from '../user-form/user-form';
import { DeleteConfirmComponent } from '../delete-confirm/delete-confirm';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatSelectModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserListComponent implements OnInit {
  displayedColumns = ['usuario', 'primerNombre', 'primerApellido', 'departamento', 'cargo', 'email', 'acciones'];

  users         = signal<User[]>([]);
  departamentos = signal<Departamento[]>([]);
  cargos        = signal<Cargo[]>([]);
  loading       = signal(true);

  filterDep   = signal<number | null>(null);
  filterCargo = signal<number | null>(null);
  hoveredRow  = signal<User | null>(null);

  filteredUsers = computed(() => {
    let list = this.users();
    const dep   = this.filterDep();
    const cargo = this.filterCargo();
    if (dep   != null) list = list.filter(u => Number(u.idDepartamento) === Number(dep));
    if (cargo != null) list = list.filter(u => Number(u.idCargo)        === Number(cargo));
    return list;
  });

  filteredCargosForFilter = computed(() => {
    const depId = this.filterDep();
    if (depId == null) return this.cargos();
    return this.departamentos().find(d => d.id === depId)?.cargos ?? [];
  });

  isAdmin = computed(() => this.auth.isAdmin());

  constructor(
    private userSvc: UserService,
    private depSvc: DepartamentoService,
    public auth: AuthService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {
    effect(() => {
      const depId   = this.filterDep();
      const cargoId = this.filterCargo();
      if (depId != null && cargoId != null) {
        const dept  = this.departamentos().find(d => d.id === depId);
        const valid = dept?.cargos?.some(c => c.id === cargoId) ?? false;
        if (!valid) this.filterCargo.set(null);
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  private loadAll(): void {
    this.loading.set(true);
    forkJoin({
      usersRes: this.userSvc.getAll(),
      depsRes:  this.depSvc.getAll(),
    }).subscribe({
      next: ({ usersRes, depsRes }) => {
        this.users.set(Array.isArray(usersRes.data) ? usersRes.data : []);

        const deps = Array.isArray(depsRes.data) ? depsRes.data : [];
        this.departamentos.set(deps);

        const cargosMap = new Map<number, Cargo>();
        deps.forEach(d => (d.cargos ?? []).forEach(c => cargosMap.set(c.id, c)));
        this.cargos.set([...cargosMap.values()]);

        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading.set(false);
        this.cdr.markForCheck();
      },
    });
  }

  openCreate(): void {
    const ref = this.dialog.open(UserFormComponent, {
      width: '620px',
      panelClass: 'user-dialog-panel',
      data: { departamentos: this.departamentos() },
    });
    ref.afterClosed().subscribe((created: User | null) => {
      if (!created) return;
      this.users.update(list => [...list, created]);
      this.cdr.markForCheck();
      this.showSnack('Usuario registrado');
    });
  }

  openEdit(user: User): void {
    const ref = this.dialog.open(UserFormComponent, {
      width: '620px',
      panelClass: 'user-dialog-panel',
      data: { user, departamentos: this.departamentos() },
    });
    ref.afterClosed().subscribe((updated: User | null) => {
      if (!updated) return;
      this.users.update(list => list.map(u => u.id === user.id ? updated : u));
      this.cdr.markForCheck();
      this.showSnack('Usuario actualizado');
    });
  }

  openDelete(user: User): void {
    const ref = this.dialog.open(DeleteConfirmComponent, {
      width: '444px',
      panelClass: 'confirm-dialog-panel',
      data: user,
    });
    ref.afterClosed().subscribe((deleted: boolean) => {
      if (!deleted) return;
      this.users.update(list => list.filter(u => u.id !== user.id));
      this.cdr.markForCheck();
      this.showSnack('Usuario eliminado');
    });
  }

  logout(): void { this.auth.logout(); }

  private showSnack(msg: string): void {
    Swal.fire({
      icon: 'success',
      title: '¡Éxito!',
      text: msg,
      timer: 2500,
      timerProgressBar: true,
      showConfirmButton: false,
      position: 'center',
    });
  }

  private showError(err: any): void {
    const msg = err?.error?.message ?? 'Ocurrió un error. Intente nuevamente.';
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: msg,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#006ab2',
    });
  }
}
