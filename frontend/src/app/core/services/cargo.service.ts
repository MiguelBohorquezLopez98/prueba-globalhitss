import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Cargo } from '../../models/cargo.model';

type CargoResponse = { success: boolean; data: Cargo[] };

@Injectable({ providedIn: 'root' })
export class CargoService {
  private cache$?: Observable<CargoResponse>;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CargoResponse> {
    if (!this.cache$) {
      this.cache$ = this.http
        .get<CargoResponse>(`${environment.apiUrl}/cargos`)
        .pipe(shareReplay(1));
    }
    return this.cache$;
  }
}
