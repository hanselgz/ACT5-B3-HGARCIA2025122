import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Paciente } from "./models/Paciente";
import type { Medico } from "./models/Medico";
import type { Especialidad } from "./models/Especialidad";
import type { Horario } from "./models/Horario";
import type { Cita } from "./models/Cita";
import type { Consulta } from "./models/Consulta";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");

function leerArchivo<T>(nombre: string): T[] {
  const ruta = path.join(dataDir, nombre);
  if (!existsSync(ruta)) return [];
  const contenido = readFileSync(ruta, "utf-8").trim();
  if (!contenido) return [];
  return JSON.parse(contenido) as T[];
}

function escribirArchivo<T>(nombre: string, datos: T[]): void {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  writeFileSync(path.join(dataDir, nombre), JSON.stringify(datos, null, 2) + "\n", "utf-8");
}

export const pacienteRepo = {
  findAll(): Paciente[] {
    return leerArchivo<Paciente>("pacientes.json");
  },
  findById(id: string): Paciente | undefined {
    return this.findAll().find((p) => p.id === id);
  },
  create(datos: Omit<Paciente, "id">): Paciente {
    const items = this.findAll();
    const nuevo: Paciente = { id: randomUUID(), ...datos };
    items.push(nuevo);
    escribirArchivo("pacientes.json", items);
    return nuevo;
  },
  update(id: string, datos: Partial<Omit<Paciente, "id">>): Paciente | undefined {
    const items = this.findAll();
    const index = items.findIndex((p) => p.id === id);
    if (index === -1) return undefined;
    const actualizado: Paciente = { ...items[index], ...datos, id };
    items[index] = actualizado;
    escribirArchivo("pacientes.json", items);
    return actualizado;
  },
  delete(id: string): boolean {
    const items = this.findAll();
    const filtrados = items.filter((p) => p.id !== id);
    if (filtrados.length === items.length) return false;
    escribirArchivo("pacientes.json", filtrados);
    return true;
  },
};

export const medicoRepo = {
  findAll(): Medico[] {
    return leerArchivo<Medico>("medicos.json");
  },
  findById(id: string): Medico | undefined {
    return this.findAll().find((m) => m.id === id);
  },
  create(datos: Omit<Medico, "id">): Medico {
    const items = this.findAll();
    const nuevo: Medico = { id: randomUUID(), ...datos };
    items.push(nuevo);
    escribirArchivo("medicos.json", items);
    return nuevo;
  },
  update(id: string, datos: Partial<Omit<Medico, "id">>): Medico | undefined {
    const items = this.findAll();
    const index = items.findIndex((m) => m.id === id);
    if (index === -1) return undefined;
    const actualizado: Medico = { ...items[index], ...datos, id };
    items[index] = actualizado;
    escribirArchivo("medicos.json", items);
    return actualizado;
  },
  delete(id: string): boolean {
    const items = this.findAll();
    const filtrados = items.filter((m) => m.id !== id);
    if (filtrados.length === items.length) return false;
    escribirArchivo("medicos.json", filtrados);
    return true;
  },
};

export const especialidadRepo = {
  findAll(): Especialidad[] {
    return leerArchivo<Especialidad>("especialidades.json");
  },
  findById(id: string): Especialidad | undefined {
    return this.findAll().find((e) => e.id === id);
  },
  create(datos: Omit<Especialidad, "id">): Especialidad {
    const items = this.findAll();
    const nuevo: Especialidad = { id: randomUUID(), ...datos };
    items.push(nuevo);
    escribirArchivo("especialidades.json", items);
    return nuevo;
  },
  update(id: string, datos: Partial<Omit<Especialidad, "id">>): Especialidad | undefined {
    const items = this.findAll();
    const index = items.findIndex((e) => e.id === id);
    if (index === -1) return undefined;
    const actualizado: Especialidad = { ...items[index], ...datos, id };
    items[index] = actualizado;
    escribirArchivo("especialidades.json", items);
    return actualizado;
  },
  delete(id: string): boolean {
    const items = this.findAll();
    const filtrados = items.filter((e) => e.id !== id);
    if (filtrados.length === items.length) return false;
    escribirArchivo("especialidades.json", filtrados);
    return true;
  },
};

export const horarioRepo = {
  findAll(): Horario[] {
    return leerArchivo<Horario>("horarios.json");
  },
  findById(id: string): Horario | undefined {
    return this.findAll().find((h) => h.id === id);
  },
  create(datos: Omit<Horario, "id">): Horario {
    const items = this.findAll();
    const nuevo: Horario = { id: randomUUID(), ...datos };
    items.push(nuevo);
    escribirArchivo("horarios.json", items);
    return nuevo;
  },
  update(id: string, datos: Partial<Omit<Horario, "id">>): Horario | undefined {
    const items = this.findAll();
    const index = items.findIndex((h) => h.id === id);
    if (index === -1) return undefined;
    const actualizado: Horario = { ...items[index], ...datos, id };
    items[index] = actualizado;
    escribirArchivo("horarios.json", items);
    return actualizado;
  },
  delete(id: string): boolean {
    const items = this.findAll();
    const filtrados = items.filter((h) => h.id !== id);
    if (filtrados.length === items.length) return false;
    escribirArchivo("horarios.json", filtrados);
    return true;
  },
};

export const citaRepo = {
  findAll(): Cita[] {
    return leerArchivo<Cita>("citas.json");
  },
  findById(id: string): Cita | undefined {
    return this.findAll().find((c) => c.id === id);
  },
  create(datos: Omit<Cita, "id">): Cita {
    const items = this.findAll();
    const nuevo: Cita = { id: randomUUID(), ...datos };
    items.push(nuevo);
    escribirArchivo("citas.json", items);
    return nuevo;
  },
  update(id: string, datos: Partial<Omit<Cita, "id">>): Cita | undefined {
    const items = this.findAll();
    const index = items.findIndex((c) => c.id === id);
    if (index === -1) return undefined;
    const actualizado: Cita = { ...items[index], ...datos, id };
    items[index] = actualizado;
    escribirArchivo("citas.json", items);
    return actualizado;
  },
  delete(id: string): boolean {
    const items = this.findAll();
    const filtrados = items.filter((c) => c.id !== id);
    if (filtrados.length === items.length) return false;
    escribirArchivo("citas.json", filtrados);
    return true;
  },
};

export const consultaRepo = {
  findAll(): Consulta[] {
    return leerArchivo<Consulta>("consultas.json");
  },
  findById(id: string): Consulta | undefined {
    return this.findAll().find((c) => c.id === id);
  },
  create(datos: Omit<Consulta, "id">): Consulta {
    const items = this.findAll();
    const nuevo: Consulta = { id: randomUUID(), ...datos };
    items.push(nuevo);
    escribirArchivo("consultas.json", items);
    return nuevo;
  },
  update(id: string, datos: Partial<Omit<Consulta, "id">>): Consulta | undefined {
    const items = this.findAll();
    const index = items.findIndex((c) => c.id === id);
    if (index === -1) return undefined;
    const actualizado: Consulta = { ...items[index], ...datos, id };
    items[index] = actualizado;
    escribirArchivo("consultas.json", items);
    return actualizado;
  },
  delete(id: string): boolean {
    const items = this.findAll();
    const filtrados = items.filter((c) => c.id !== id);
    if (filtrados.length === items.length) return false;
    escribirArchivo("consultas.json", filtrados);
    return true;
  },
};
