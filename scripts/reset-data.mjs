import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "src", "data");

writeFileSync(path.join(dataDir, "citas.json"), "[]\n", "utf-8");
writeFileSync(path.join(dataDir, "consultas.json"), "[]\n", "utf-8");

console.log("citas.json y consultas.json restablecidos a [].");
console.log("pacientes.json, medicos.json, especialidades.json y horarios.json no se modifican.");
