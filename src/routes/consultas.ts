import { Router } from "express";
import { consultaRepo, citaRepo } from "../almacenamiento";

export const consultasRouter = Router();

consultasRouter.get("/", (req, res) => {
  const { citaId } = req.query;
  let consultas = consultaRepo.findAll();
  if (citaId) consultas = consultas.filter((c) => c.citaId === citaId);
  return res.json(consultas);
});

consultasRouter.get("/:id", (req, res) => {
  const consulta = consultaRepo.findById(req.params.id as string);
  if (!consulta) return res.status(404).json({ error: "Consulta no encontrada" });
  return res.json(consulta);
});

consultasRouter.post("/", (req, res) => {
  const { citaId, diagnostico, tratamiento, observaciones } = req.body ?? {};
  if (!citaId || !diagnostico || !tratamiento) {
    return res.status(400).json({ error: "citaId, diagnostico y tratamiento son obligatorios" });
  }

  const cita = citaRepo.findById(citaId);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada" });

  if (cita.estado !== "atendida") {
    return res.status(400).json({
      error: "Solo se pueden registrar consultas de citas atendidas. Marque la cita como atendida primero (PATCH /citas/:id/atender).",
    });
  }

  const yaExiste = consultaRepo.findAll().some((c) => c.citaId === citaId);
  if (yaExiste) {
    return res.status(409).json({ error: "Ya existe una consulta registrada para esta cita" });
  }

  const nuevaConsulta = consultaRepo.create({
    citaId,
    diagnostico,
    tratamiento,
    observaciones,
    fecha: new Date().toISOString(),
  });

  return res.status(201).json(nuevaConsulta);
});

consultasRouter.put("/:id", (req, res) => {
  const actualizada = consultaRepo.update(req.params.id as string, req.body ?? {});
  if (!actualizada) return res.status(404).json({ error: "Consulta no encontrada" });
  return res.json(actualizada);
});

consultasRouter.delete("/:id", (req, res) => {
  const eliminado = consultaRepo.delete(req.params.id as string);
  if (!eliminado) return res.status(404).json({ error: "Consulta no encontrada" });
  return res.status(204).send();
});
