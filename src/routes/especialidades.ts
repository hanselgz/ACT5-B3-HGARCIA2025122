import { Router } from "express";
import { especialidadRepo, medicoRepo } from "../almacenamiento";

export const especialidadesRouter = Router();

especialidadesRouter.get("/", (_req, res) => {
  return res.json(especialidadRepo.findAll());
});

especialidadesRouter.get("/:id", (req, res) => {
  const especialidad = especialidadRepo.findById(req.params.id as string);
  if (!especialidad) return res.status(404).json({ error: "Especialidad no encontrada" });
  return res.json(especialidad);
});

especialidadesRouter.post("/", (req, res) => {
  const { nombre, descripcion } = req.body ?? {};
  if (!nombre) {
    return res.status(400).json({ error: "El campo 'nombre' es obligatorio" });
  }
  const nueva = especialidadRepo.create({ nombre, descripcion });
  return res.status(201).json(nueva);
});

especialidadesRouter.put("/:id", (req, res) => {
  const actualizada = especialidadRepo.update(req.params.id as string, req.body ?? {});
  if (!actualizada) return res.status(404).json({ error: "Especialidad no encontrada" });
  return res.json(actualizada);
});

especialidadesRouter.delete("/:id", (req, res) => {
  const id = req.params.id as string;
  const enUso = medicoRepo.findAll().some((m) => m.especialidadId === id);
  if (enUso) {
    return res
      .status(409)
      .json({ error: "No se puede eliminar la especialidad: hay médicos asociados a ella" });
  }
  const eliminado = especialidadRepo.delete(id);
  if (!eliminado) return res.status(404).json({ error: "Especialidad no encontrada" });
  return res.status(204).send();
});
