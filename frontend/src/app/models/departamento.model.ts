import { Cargo } from './cargo.model';

export interface Departamento {
  id: number;
  codigo: string;
  nombre: string;
  activo: boolean;
  cargos?: Cargo[];
}
