export function timeToMinutes(time: string): number {
  const [horas, minutos] = time.split(":").map(Number);
  return (horas ?? 0) * 60 + (minutos ?? 0);
}

export function minutesToTime(totalMinutos: number): string {
  const horas = Math.floor(totalMinutos / 60)
    .toString()
    .padStart(2, "0");
  const minutos = (totalMinutos % 60).toString().padStart(2, "0");
  return `${horas}:${minutos}`;
}

const DIAS_SEMANA = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
] as const;

export function obtenerDiaSemana(fecha: string): (typeof DIAS_SEMANA)[number] {
  const date = new Date(`${fecha}T00:00:00`);
  return DIAS_SEMANA[date.getDay()] as (typeof DIAS_SEMANA)[number];
}

export function seSolapan(
  inicioA: string,
  finA: string,
  inicioB: string,
  finB: string
): boolean {
  const a1 = timeToMinutes(inicioA);
  const a2 = timeToMinutes(finA);
  const b1 = timeToMinutes(inicioB);
  const b2 = timeToMinutes(finB);
  return a1 < b2 && b1 < a2;
}

export function esFechaValida(fecha: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(new Date(`${fecha}T00:00:00`).getTime());
}

export function esHoraValida(hora: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(hora);
}
