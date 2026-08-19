import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Departamento } from '../../models/departamento.model';

type DepartamentoResponse = { success: boolean; data: Departamento[] };

@Injectable({ providedIn: 'root' })
export class DepartamentoService {
  private cache$?: Observable<DepartamentoResponse>;

  constructor(private http: HttpClient) {}

  getAll(): Observable<DepartamentoResponse> {
    if (!this.cache$) {
      this.cache$ = this.http
        .get<DepartamentoResponse>(`${environment.apiUrl}/departamentos`)
        .pipe(shareReplay(1));
    }
    return this.cache$;
  }
}
