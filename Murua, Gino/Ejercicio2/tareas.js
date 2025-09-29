import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body, query } from "express-validator";

const router = express.Router();

// Validación de filtro en GET
const validarFiltro = [
  query("completada")
    .optional()
    .isBoolean().withMessage("Completada debe ser true o false"),
];

// Validaciones para POST y PUT
const validarTarea = [
  body("nombre")
    .notEmpty().withMessage("El nombre es obligatorio")
    .isLength({ max: 45 }).withMessage("Máximo 45 caracteres")
    .custom(async (value, { req }) => {
      let sql = "SELECT * FROM tareas WHERE tarea = ?";
      let params = [value];

      if (req.params.id) {
        sql += " AND id <> ?";
        params.push(req.params.id);
      }

      const [rows] = await db.execute(sql, params);
      if (rows.length > 0) {
        return Promise.reject("Ya existe una tarea con ese nombre");
      }
    }),
  body("completada")
    .optional()
    .isBoolean().withMessage("Completada debe ser true o false"),
];

// GET todas las tareas (con filtro opcional)
router.get("/", validarFiltro, verificarValidaciones, async (req, res) => {
  const { completada } = req.query;

  let sql = "SELECT id, tarea AS nombre, estado AS completada FROM tareas";
  const params = [];

  if (completada !== undefined) {
    sql += " WHERE estado = ?";
    params.push(completada === "true" ? 1 : 0);
  }

  const [rows] = await db.execute(sql, params);
  const tareas = rows.map(t => ({ ...t, completada: !!t.completada }));

  res.json({ success: true, data: tareas });
});

// Crear nueva tarea
router.post("/", validarTarea, verificarValidaciones, async (req, res) => {
  const { nombre } = req.body;
  const estado = 0; 

  const [result] = await db.execute(
    "INSERT INTO tareas (tarea, estado) VALUES (?, ?)",
    [nombre, estado]
  );

  res.json({
    success: true,
    data: { id: result.insertId, nombre, completada: false },
  });
});

// Modificar tarea
router.put("/:id", validarId, validarTarea, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const { nombre, completada } = req.body;

  const [rows] = await db.execute("SELECT * FROM tareas WHERE id = ?", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Tarea no encontrada" });
  }

  await db.execute(
    "UPDATE tareas SET tarea=?, estado=? WHERE id=?",
    [nombre, completada ? 1 : 0, id]
  );

  res.json({ success: true, data: { id, nombre, completada: !!completada } });
});

// Eliminar tarea
router.delete("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  const [rows] = await db.execute("SELECT * FROM tareas WHERE id = ?", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Tarea no encontrada" });
  }

  await db.execute("DELETE FROM tareas WHERE id=?", [id]);
  res.json({ success: true, data: { id } });
});

export default router;
