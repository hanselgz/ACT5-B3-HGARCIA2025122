export interface Paciente {
  id: string;
  nombre: string;
  apellido: string;
  documento: string;
  telefono?: string;
  email?: string;
  fechaNacimiento?: string;
}
