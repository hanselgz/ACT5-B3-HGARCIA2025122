export type EstadoCita =
  | "pendiente"
  | "confirmada"
  | "atendida"
  | "cancelada"
  | "no_asistio";

export interface Cita {
  id: string;
  pacienteId: string;
  medicoId: string;
  especialidadId: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: EstadoCita;
  creadaEn: string;
  motivo?: string;
}
