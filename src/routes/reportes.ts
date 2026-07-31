import { Router } from "express";
import { citaRepo, medicoRepo, especialidadRepo, pacienteRepo } from "../almacenamiento";

export const reportesRouter = Router();

reportesRouter.get("/por-medico", (_req, res) => {
  const citas = citaRepo.findAll();
  const medicos = medicoRepo.findAll();

  const reporte = medicos.map((medico) => {
    const citasMedico = citas.filter((c) => c.medicoId === medico.id);
    return {
      medicoId: medico.id,
      nombre: `${medico.nombre} ${medico.apellido}`,
      totalCitas: citasMedico.length,
      pendientes: citasMedico.filter((c) => c.estado === "pendiente").length,
      confirmadas: citasMedico.filter((c) => c.estado === "confirmada").length,
      atendidas: citasMedico.filter((c) => c.estado === "atendida").length,
      canceladas: citasMedico.filter((c) => c.estado === "cancelada").length,
      inasistencias: citasMedico.filter((c) => c.estado === "no_asistio").length,
    };
  });

  return res.json(reporte);
});

reportesRouter.get("/por-especialidad", (_req, res) => {
  const citas = citaRepo.findAll();
  const especialidades = especialidadRepo.findAll();

  const reporte = especialidades.map((especialidad) => {
    const citasEspecialidad = citas.filter((c) => c.especialidadId === especialidad.id);
    return {
      especialidadId: especialidad.id,
      nombre: especialidad.nombre,
      totalCitas: citasEspecialidad.length,
      pendientes: citasEspecialidad.filter((c) => c.estado === "pendiente").length,
      confirmadas: citasEspecialidad.filter((c) => c.estado === "confirmada").length,
      atendidas: citasEspecialidad.filter((c) => c.estado === "atendida").length,
      canceladas: citasEspecialidad.filter((c) => c.estado === "cancelada").length,
      inasistencias: citasEspecialidad.filter((c) => c.estado === "no_asistio").length,
    };
  });

  return res.json(reporte);
});

reportesRouter.get("/inasistencias", (_req, res) => {
  const citas = citaRepo.findAll().filter((c) => c.estado === "no_asistio");
  const medicos = medicoRepo.findAll();
  const pacientes = pacienteRepo.findAll();

  const detalle = citas.map((c) => {
    const medico = medicos.find((m) => m.id === c.medicoId);
    const paciente = pacientes.find((p) => p.id === c.pacienteId);
    return {
      citaId: c.id,
      fecha: c.fecha,
      horaInicio: c.horaInicio,
      medico: medico ? `${medico.nombre} ${medico.apellido}` : c.medicoId,
      paciente: paciente ? `${paciente.nombre} ${paciente.apellido}` : c.pacienteId,
    };
  });

  return res.json({ totalInasistencias: citas.length, detalle });
});
