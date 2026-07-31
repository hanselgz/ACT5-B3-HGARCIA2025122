import { Router } from "express";
import { horarioRepo, medicoRepo } from "../almacenamiento";
import { esHoraValida } from "../utils/time";
import type { DiaSemana } from "../models/Horario";

const DIAS_VALIDOS: DiaSemana[] = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

export const horariosRouter = Router();

horariosRouter.get("/", (req, res) => {
  const { medicoId } = req.query;
  let horarios = horarioRepo.findAll();
  if (medicoId) horarios = horarios.filter((h) => h.medicoId === medicoId);
  return res.json(horarios);
});

horariosRouter.get("/:id", (req, res) => {
  const horario = horarioRepo.findById(req.params.id as string);
  if (!horario) return res.status(404).json({ error: "Horario no encontrado" });
  return res.json(horario);
});

horariosRouter.post("/", (req, res) => {
  const { medicoId, diaSemana, horaInicio, horaFin, duracionCitaMinutos } = req.body ?? {};

  if (!medicoId || !diaSemana || !horaInicio || !horaFin || !duracionCitaMinutos) {
    return res.status(400).json({
      error: "medicoId, diaSemana, horaInicio, horaFin y duracionCitaMinutos son obligatorios",
    });
  }
  if (!medicoRepo.findById(medicoId)) {
    return res.status(404).json({ error: "Médico no encontrado" });
  }
  if (!DIAS_VALIDOS.includes(diaSemana)) {
    return res.status(400).json({ error: `diaSemana debe ser uno de: ${DIAS_VALIDOS.join(", ")}` });
  }
  if (!esHoraValida(horaInicio) || !esHoraValida(horaFin) || horaInicio >= horaFin) {
    return res.status(400).json({ error: "horaInicio/horaFin inválidos (formato HH:mm, inicio < fin)" });
  }

  const nuevo = horarioRepo.create({ medicoId, diaSemana, horaInicio, horaFin, duracionCitaMinutos });
  return res.status(201).json(nuevo);
});

horariosRouter.put("/:id", (req, res) => {
  const actualizado = horarioRepo.update(req.params.id as string, req.body ?? {});
  if (!actualizado) return res.status(404).json({ error: "Horario no encontrado" });
  return res.json(actualizado);
});

horariosRouter.delete("/:id", (req, res) => {
  const eliminado = horarioRepo.delete(req.params.id as string);
  if (!eliminado) return res.status(404).json({ error: "Horario no encontrado" });
  return res.status(204).send();
});
