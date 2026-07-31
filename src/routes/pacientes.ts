import { Router } from "express";
import { pacienteRepo } from "../almacenamiento";

export const pacientesRouter = Router();

pacientesRouter.get("/", (_req, res) => {
  return res.json(pacienteRepo.findAll());
});

pacientesRouter.get("/:id", (req, res) => {
  const paciente = pacienteRepo.findById(req.params.id as string);
  if (!paciente) return res.status(404).json({ error: "Paciente no encontrado" });
  return res.json(paciente);
});

pacientesRouter.post("/", (req, res) => {
  const { nombre, apellido, documento, telefono, email, fechaNacimiento } = req.body ?? {};
  if (!nombre || !apellido || !documento) {
    return res.status(400).json({ error: "nombre, apellido y documento son obligatorios" });
  }
  const yaExiste = pacienteRepo.findAll().some((p) => p.documento === documento);
  if (yaExiste) {
    return res.status(409).json({ error: "Ya existe un paciente registrado con ese documento" });
  }
  const nuevo = pacienteRepo.create({ nombre, apellido, documento, telefono, email, fechaNacimiento });
  return res.status(201).json(nuevo);
});

pacientesRouter.put("/:id", (req, res) => {
  const actualizado = pacienteRepo.update(req.params.id as string, req.body ?? {});
  if (!actualizado) return res.status(404).json({ error: "Paciente no encontrado" });
  return res.json(actualizado);
});

pacientesRouter.delete("/:id", (req, res) => {
  const eliminado = pacienteRepo.delete(req.params.id as string);
  if (!eliminado) return res.status(404).json({ error: "Paciente no encontrado" });
  return res.status(204).send();
});
