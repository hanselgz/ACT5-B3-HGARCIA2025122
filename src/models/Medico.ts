export interface Medico {
  id: string;
  nombre: string;
  apellido: string;
  especialidadId: string;
  telefono?: string;
  email?: string;
  activo: boolean;
}
