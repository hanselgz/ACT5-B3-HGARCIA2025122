import { Router } from "express";
import { medicoRepo, especialidadRepo, citaRepo } from "../almacenamiento";

export const medicosRouter = Router();

medicosRouter.get("/", (req, res) => {
  const { especialidadId } = req.query;
  let medicos = medicoRepo.findAll();
  if (especialidadId) medicos = medicos.filter((m) => m.especialidadId === especialidadId);
  return res.json(medicos);
});

medicosRouter.get("/:id", (req, res) => {
  const medico = medicoRepo.findById(req.params.id as string);
  if (!medico) return res.status(404).json({ error: "Médico no encontrado" });
  return res.json(medico);
});

medicosRouter.post("/", (req, res) => {
  const { nombre, apellido, especialidadId, telefono, email, activo } = req.body ?? {};
  if (!nombre || !apellido || !especialidadId) {
    return res.status(400).json({ error: "nombre, apellido y especialidadId son obligatorios" });
  }
  const especialidad = especialidadRepo.findById(especialidadId);
  if (!especialidad) return res.status(404).json({ error: "Especialidad no encontrada" });

  const nuevo = medicoRepo.create({
    nombre,
    apellido,
    especialidadId,
    telefono,
    email,
    activo: activo ?? true,
  });
  return res.status(201).json(nuevo);
});

medicosRouter.put("/:id", (req, res) => {
  const body = { ...(req.body ?? {}) };
  if (body.especialidadId && !especialidadRepo.findById(body.especialidadId)) {
    return res.status(404).json({ error: "Especialidad no encontrada" });
  }
  const actualizado = medicoRepo.update(req.params.id as string, body);
  if (!actualizado) return res.status(404).json({ error: "Médico no encontrado" });
  return res.json(actualizado);
});

medicosRouter.delete("/:id", (req, res) => {
  const medico = medicoRepo.findById(req.params.id as string);
  if (!medico) return res.status(404).json({ error: "Médico no encontrado" });

  const tieneCitasPendientes = citaRepo
    .findAll()
    .some((c) => c.medicoId === medico.id && (c.estado === "pendiente" || c.estado === "confirmada"));

  if (tieneCitasPendientes) {
    return res
      .status(409)
      .json({ error: "No se puede eliminar un médico con citas pendientes o confirmadas" });
  }

  medicoRepo.delete(medico.id);
  return res.status(204).send();
});
