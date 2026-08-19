import { Departamento } from './departamento.model';
import { Cargo } from './cargo.model';

export interface User {
  id: number;
  usuario: string;
  primerNombre: string;
  segundoNombre?: string;
  primerApellido: string;
  segundoApellido?: string;
  idDepartamento: number;
  idCargo: number;
  email: string;
  departamento?: Departamento;
  cargo?: Cargo;
}

export interface UserPayload {
  usuario: string;
  primerNombre: string;
  segundoNombre?: string;
  primerApellido: string;
  segundoApellido?: string;
  idDepartamento: number;
  idCargo: number;
  email: string;
  password?: string;
}
