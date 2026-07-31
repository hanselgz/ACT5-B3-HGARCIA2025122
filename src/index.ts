import express from "express";
import { pacientesRouter } from "./routes/pacientes";
import { medicosRouter } from "./routes/medicos";
import { especialidadesRouter } from "./routes/especialidades";
import { horariosRouter } from "./routes/horarios";
import { citasRouter } from "./routes/citas";
import { consultasRouter } from "./routes/consultas";
import { reportesRouter } from "./routes/reportes";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    mensaje: "API Clínica - Administración de citas médicas",
    almacenamiento: "Archivos JSON en src/data (sin base de datos)",
    entidades: ["pacientes", "medicos", "especialidades", "horarios", "citas", "consultas"],
    documentacion: "Ver README.md y docs/postman_collection.json",
  });
});

app.use("/pacientes", pacientesRouter);
app.use("/medicos", medicosRouter);
app.use("/especialidades", especialidadesRouter);
app.use("/horarios", horariosRouter);
app.use("/citas", citasRouter);
app.use("/consultas", consultasRouter);
app.use("/reportes", reportesRouter);

app.use((_req: express.Request, res: express.Response) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(400).json({ error: "Solicitud inválida", detalle: err instanceof Error ? err.message : err });
});

app.listen(PORT, () => {
  console.log(`API Clínica corriendo en http://localhost:${PORT}`);
});
