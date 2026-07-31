import { Router } from "express";
import { citaRepo, pacienteRepo, medicoRepo, especialidadRepo, consultaRepo } from "../almacenamiento";
import { medicoDisponibleEnHorario, existeSolapamiento, obtenerSlotsDisponibles } from "../services/disponibilidad";
import { esFechaValida, esHoraValida } from "../utils/time";
import type { EstadoCita } from "../models/Cita";

export const citasRouter = Router();

citasRouter.get("/", (req, res) => {
  const { medicoId, pacienteId, estado, fecha } = req.query;
  let citas = citaRepo.findAll();
  if (medicoId) citas = citas.filter((c) => c.medicoId === medicoId);
  if (pacienteId) citas = citas.filter((c) => c.pacienteId === pacienteId);
  if (estado) citas = citas.filter((c) => c.estado === estado);
  if (fecha) citas = citas.filter((c) => c.fecha === fecha);
  return res.json(citas);
});

citasRouter.get("/disponibilidad", (req, res) => {
  const { medicoId, fecha } = req.query;
  if (!medicoId || !fecha) {
    return res.status(400).json({ error: "medicoId y fecha son obligatorios (query params)" });
  }
  if (!esFechaValida(String(fecha))) {
    return res.status(400).json({ error: "fecha inválida, formato esperado YYYY-MM-DD" });
  }
  const medico = medicoRepo.findById(String(medicoId));
  if (!medico) return res.status(404).json({ error: "Médico no encontrado" });

  const slotsDisponibles = obtenerSlotsDisponibles(String(medicoId), String(fecha));
  return res.json({ medicoId, fecha, slotsDisponibles });
});

citasRouter.get("/:id", (req, res) => {
  const cita = citaRepo.findById(req.params.id as string);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });
  return res.json(cita);
});

citasRouter.post("/", (req, res) => {
  const { pacienteId, medicoId, especialidadId, fecha, horaInicio, horaFin, motivo } = req.body ?? {};

  if (!pacienteId || !medicoId || !especialidadId || !fecha || !horaInicio || !horaFin) {
    return res.status(400).json({
      error: "pacienteId, medicoId, especialidadId, fecha, horaInicio y horaFin son obligatorios",
    });
  }
  if (!esFechaValida(fecha) || !esHoraValida(horaInicio) || !esHoraValida(horaFin) || horaInicio >= horaFin) {
    return res.status(400).json({ error: "fecha/horaInicio/horaFin inválidos" });
  }

  const paciente = pacienteRepo.findById(pacienteId);
  if (!paciente) return res.status(404).json({ error: "Paciente no encontrado" });

  const medico = medicoRepo.findById(medicoId);
  if (!medico) return res.status(404).json({ error: "Médico no encontrado" });
  if (!medico.activo) return res.status(400).json({ error: "El médico no está activo" });

  const especialidad = especialidadRepo.findById(especialidadId);
  if (!especialidad) return res.status(404).json({ error: "Especialidad no encontrada" });

  if (!medicoDisponibleEnHorario(medicoId, fecha, horaInicio, horaFin)) {
    return res.status(400).json({ error: "El médico no tiene horario de atención en ese día/hora" });
  }

  if (existeSolapamiento(medicoId, fecha, horaInicio, horaFin)) {
    return res
      .status(409)
      .json({ error: "Ya existe una cita para ese médico en ese horario (no se permiten citas duplicadas)" });
  }

  const nuevaCita = citaRepo.create({
    pacienteId,
    medicoId,
    especialidadId,
    fecha,
    horaInicio,
    horaFin,
    estado: "pendiente" as EstadoCita,
    creadaEn: new Date().toISOString(),
    motivo,
  });

  return res.status(201).json(nuevaCita);
});

citasRouter.patch("/:id/confirmar", (req, res) => {
  const cita = citaRepo.findById(req.params.id as string);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });
  if (cita.estado !== "pendiente") {
    return res.status(400).json({ error: `No se puede confirmar una cita en estado '${cita.estado}'` });
  }
  const actualizada = citaRepo.update(cita.id, { estado: "confirmada" });
  return res.json(actualizada);
});

citasRouter.patch("/:id/reprogramar", (req, res) => {
  const cita = citaRepo.findById(req.params.id as string);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });
  if (cita.estado === "atendida" || cita.estado === "cancelada") {
    return res.status(400).json({ error: `No se puede reprogramar una cita en estado '${cita.estado}'` });
  }

  const { fecha, horaInicio, horaFin } = req.body ?? {};
  if (!fecha || !horaInicio || !horaFin) {
    return res.status(400).json({ error: "fecha, horaInicio y horaFin son obligatorios" });
  }
  if (!esFechaValida(fecha) || !esHoraValida(horaInicio) || !esHoraValida(horaFin) || horaInicio >= horaFin) {
    return res.status(400).json({ error: "fecha/horaInicio/horaFin inválidos" });
  }

  if (!medicoDisponibleEnHorario(cita.medicoId, fecha, horaInicio, horaFin)) {
    return res.status(400).json({ error: "El médico no tiene horario de atención en ese día/hora" });
  }
  if (existeSolapamiento(cita.medicoId, fecha, horaInicio, horaFin, cita.id)) {
    return res.status(409).json({ error: "Ya existe una cita para ese médico en ese horario" });
  }

  const actualizada = citaRepo.update(cita.id, { fecha, horaInicio, horaFin, estado: "pendiente" });
  return res.json(actualizada);
});

citasRouter.patch("/:id/atender", (req, res) => {
  const cita = citaRepo.findById(req.params.id as string);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });
  if (cita.estado !== "confirmada") {
    return res.status(400).json({ error: "Solo se pueden atender citas confirmadas" });
  }
  const actualizada = citaRepo.update(cita.id, { estado: "atendida" });
  return res.json(actualizada);
});

citasRouter.patch("/:id/inasistencia", (req, res) => {
  const cita = citaRepo.findById(req.params.id as string);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });
  if (cita.estado !== "pendiente" && cita.estado !== "confirmada") {
    return res.status(400).json({ error: `No se puede marcar inasistencia en una cita '${cita.estado}'` });
  }
  const actualizada = citaRepo.update(cita.id, { estado: "no_asistio" });
  return res.json(actualizada);
});

citasRouter.patch("/:id/cancelar", (req, res) => {
  const cita = citaRepo.findById(req.params.id as string);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });
  if (cita.estado === "atendida") {
    return res.status(400).json({ error: "No se puede cancelar una cita ya atendida" });
  }
  const actualizada = citaRepo.update(cita.id, { estado: "cancelada" });
  return res.json(actualizada);
});

citasRouter.delete("/:id", (req, res) => {
  const cita = citaRepo.findById(req.params.id as string);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });

  const tieneConsulta = consultaRepo.findAll().some((c) => c.citaId === cita.id);
  if (tieneConsulta) {
    return res.status(409).json({ error: "No se puede eliminar una cita que ya tiene una consulta registrada" });
  }

  citaRepo.delete(cita.id);
  return res.status(204).send();
});
