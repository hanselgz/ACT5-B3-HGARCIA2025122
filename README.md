# API Clínica — Administración de Citas Médicas (sin base de datos)

API REST construida con **Node.js + TypeScript + Express**. No usa ningún motor
de base de datos: cada entidad se guarda como un arreglo dentro de un archivo
JSON en `src/data/`, y `src/almacenamiento.ts` lee y escribe esos archivos en
cada operación. Esto da persistencia real entre reinicios del servidor sin
instalar Mongo, Postgres, MySQL, etc.

## 1. Instalación

Requiere Node.js 18+ instalado.

```bash
npm install
```

(El proyecto trae `pnpm-workspace.yaml` por si prefieres `pnpm install`, pero
`npm install` funciona igual de bien.)

## 2. Ejecutar

```bash
npm run dev
```

Esto levanta el servidor en `http://localhost:3000` con recarga automática
(`tsx watch`). También puedes usar `npm start` para correrlo sin recarga.

Para volver `citas.json` y `consultas.json` a `[]` (dejando pacientes, médicos,
especialidades y horarios tal como están) y empezar una ronda de pruebas
limpia:

```bash
npm run reset-data
```

## 3. Estructura del proyecto

```
src/
  data/                Archivos JSON = "base de datos" (uno por entidad)
  models/              Interfaces TypeScript de cada entidad
  almacenamiento.ts    Lee y escribe los .json de src/data (CRUD por entidad)
  services/
    disponibilidad.ts  Cálculo de disponibilidad automática y solapamientos
  utils/time.ts        Helpers para horas "HH:mm" y días de la semana
  routes/              Un router de Express por entidad + reportes
  index.ts             Arranque del servidor Express
docs/
  postman_collection.json  Colección lista para importar en Postman
```

## 4. Entidades

- **Pacientes**: nombre, apellido, documento, teléfono, email, fechaNacimiento.
- **Médicos**: nombre, apellido, especialidadId, teléfono, email, activo.
- **Especialidades**: nombre, descripción.
- **Horarios**: bloque semanal de atención de un médico (`medicoId`,
  `diaSemana`, `horaInicio`, `horaFin`, `duracionCitaMinutos`). A partir de
  esto se calcula la disponibilidad automática.
- **Citas**: paciente + médico + especialidad + fecha/hora + `estado`
  (`pendiente` → `confirmada` → `atendida`, o `cancelada` / `no_asistio`).
- **Consultas**: registro clínico (diagnóstico, tratamiento, observaciones)
  ligado a una cita ya atendida.

## 5. Endpoints

CRUD estándar para las 6 entidades (`GET /`, `GET /:id`, `POST /`, `PUT /:id`,
`DELETE /:id`) en:

```
/pacientes
/medicos
/especialidades
/horarios
```

### Citas — flujo de negocio

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/citas` | Lista citas. Filtros opcionales: `?medicoId=&pacienteId=&estado=&fecha=` |
| GET | `/citas/disponibilidad?medicoId=&fecha=` | Disponibilidad automática: cupos libres del médico ese día |
| GET | `/citas/:id` | Detalle de una cita |
| POST | `/citas` | Agendamiento de una nueva cita (estado inicial `pendiente`) |
| PATCH | `/citas/:id/confirmar` | Confirmación (`pendiente` → `confirmada`) |
| PATCH | `/citas/:id/reprogramar` | Reprogramación: cambia fecha/hora, revalida disponibilidad, vuelve a `pendiente` |
| PATCH | `/citas/:id/atender` | Atención de la cita (`confirmada` → `atendida`) |
| PATCH | `/citas/:id/inasistencia` | Marca que el paciente no asistió |
| PATCH | `/citas/:id/cancelar` | Cancela la cita |
| DELETE | `/citas/:id` | Elimina la cita (si no tiene consulta registrada) |

### Consultas

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/consultas` | Lista consultas. Filtro opcional `?citaId=` |
| POST | `/consultas` | Registra la consulta de una cita **ya atendida** (una sola consulta por cita) |
| PUT / DELETE | `/consultas/:id` | Editar / eliminar |

### Reportes

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/reportes/por-medico` | Total de citas y desglose por estado, por médico |
| GET | `/reportes/por-especialidad` | Total de citas y desglose por estado, por especialidad |
| GET | `/reportes/inasistencias` | Listado de citas marcadas como inasistencia |

## 6. Reglas de negocio implementadas

- **No duplicar citas**: al agendar o reprogramar, si el médico ya tiene una
  cita activa (`pendiente`, `confirmada` o `atendida`) que se solapa con el
  horario solicitado, la API responde `409 Conflict`.
- **Solo atender citas confirmadas**: `PATCH /citas/:id/atender` responde
  `400 Bad Request` si la cita no está en estado `confirmada`.
- **No eliminar médicos con citas pendientes**: `DELETE /medicos/:id`
  responde `409 Conflict` si el médico tiene citas en estado `pendiente` o
  `confirmada`.
- Adicionalmente: no se puede agendar fuera del horario declarado del médico,
  no se puede registrar una consulta si la cita no está `atendida`, y no se
  puede eliminar una especialidad si hay médicos asociados a ella.

## 7. Pruebas con Postman

1. Abre Postman → **Import** → selecciona `docs/postman_collection.json`.
2. La colección ya trae variables (`baseUrl=http://localhost:3000`,
   `pacienteId`, `medicoId`, `horarioId` apuntando a los datos semilla).
3. Ejecuta las carpetas en este orden recomendado:
   1. **Especialidades / Pacientes / Médicos / Horarios** — CRUD básico.
   2. **Citas** — las peticiones `1.` a `6.` simulan el flujo completo:
      agendar → (intento de duplicado, falla 409) → confirmar → reprogramar →
      confirmar de nuevo → atender.
   3. **Consultas** — paso `7.` registra la consulta de la cita ya atendida.
   4. **Reportes** — consulta los reportes por médico, especialidad e
      inasistencias.
4. Los requests de creación (`POST`) tienen un *test script* que guarda
   automáticamente el `id` generado en las variables de colección
   (`especialidadId`, `citaId`, `consultaId`, etc.), para que las siguientes
   peticiones los usen sin copiar/pegar nada a mano.

Los datos semilla ya incluidos (`src/data/*.json`) traen 3 especialidades,
3 médicos con horarios asignados y 2 pacientes, así que puedes probar
`/citas/disponibilidad` y agendar citas sin crear nada primero.

> Ejemplo rápido: `med-001` atiende lunes, miércoles y viernes de 08:00 a
> 12:00. `2026-08-03` es lunes, así que
> `GET /citas/disponibilidad?medicoId=med-001&fecha=2026-08-03` devuelve los
> cupos de 30 minutos libres ese día.
