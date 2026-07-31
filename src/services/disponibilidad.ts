import { horarioRepo, citaRepo } from "../almacenamiento";
import { timeToMinutes, minutesToTime, obtenerDiaSemana, seSolapan } from "../utils/time";
import type { EstadoCita } from "../models/Cita";

const ESTADOS_QUE_OCUPAN: ReadonlySet<EstadoCita> = new Set(["pendiente", "confirmada", "atendida"]);

export function obtenerSlotsDisponibles(
  medicoId: string,
  fecha: string
): { horaInicio: string; horaFin: string }[] {
  const diaSemana = obtenerDiaSemana(fecha);
  const horarios = horarioRepo
    .findAll()
    .filter((h) => h.medicoId === medicoId && h.diaSemana === diaSemana);

  if (horarios.length === 0) return [];

  const citasDelDia = citaRepo
    .findAll()
    .filter(
      (c) => c.medicoId === medicoId && c.fecha === fecha && ESTADOS_QUE_OCUPAN.has(c.estado)
    );

  const slots: { horaInicio: string; horaFin: string }[] = [];

  for (const horario of horarios) {
    const inicio = timeToMinutes(horario.horaInicio);
    const fin = timeToMinutes(horario.horaFin);
    const duracion = horario.duracionCitaMinutos;

    for (let t = inicio; t + duracion <= fin; t += duracion) {
      const slotInicio = minutesToTime(t);
      const slotFin = minutesToTime(t + duracion);
      const ocupado = citasDelDia.some((c) => seSolapan(slotInicio, slotFin, c.horaInicio, c.horaFin));
      if (!ocupado) {
        slots.push({ horaInicio: slotInicio, horaFin: slotFin });
      }
    }
  }

  return slots;
}

export function medicoDisponibleEnHorario(
  medicoId: string,
  fecha: string,
  horaInicio: string,
  horaFin: string
): boolean {
  const diaSemana = obtenerDiaSemana(fecha);
  const horarios = horarioRepo
    .findAll()
    .filter((h) => h.medicoId === medicoId && h.diaSemana === diaSemana);

  return horarios.some(
    (h) =>
      timeToMinutes(horaInicio) >= timeToMinutes(h.horaInicio) &&
      timeToMinutes(horaFin) <= timeToMinutes(h.horaFin)
  );
}

export function existeSolapamiento(
  medicoId: string,
  fecha: string,
  horaInicio: string,
  horaFin: string,
  ignorarCitaId?: string
): boolean {
  return citaRepo
    .findAll()
    .filter(
      (c) =>
        c.medicoId === medicoId &&
        c.fecha === fecha &&
        ESTADOS_QUE_OCUPAN.has(c.estado) &&
        c.id !== ignorarCitaId
    )
    .some((c) => seSolapan(horaInicio, horaFin, c.horaInicio, c.horaFin));
}
