import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router();

// Validaciones para alumno
const validarAlumno = [
  body("nombre")
    .trim()
    .toLowerCase()
    .notEmpty().withMessage("El nombre del alumno es obligatorio")
    .isLength({ max: 100 }).withMessage("El nombre no debe exceder los 100 caracteres")
    .custom(async (value, { req }) => {
      const { ID_materia } = req.body;
      const alumnoId = req.params.id || 0;
      const [rows] = await db.execute(
        "SELECT * FROM alumnos WHERE nombre = ? AND ID_materia = ? AND id != ?",
        [value, ID_materia, alumnoId]
      );
      if (rows.length > 0) {
        return Promise.reject("Este alumno ya está inscripto en la materia especificada");
      }
    }),

  body("ID_materia")
    .notEmpty().withMessage("El ID de la materia es obligatorio")
    .isInt({ min: 1 }).withMessage("El ID de la materia debe ser un entero positivo")
    .custom(async (value) => {
      const [rows] = await db.execute("SELECT * FROM materias WHERE id = ?", [value]);
      if (rows.length === 0) return Promise.reject("La materia especificada no existe");
    }),

  body("nota1")
    .notEmpty().withMessage("La nota1 es obligatoria")
    .toFloat()
    .isFloat({ min: 0, max: 10 }).withMessage("La nota1 debe ser un número entre 0 y 10"),

  body("nota2")
    .notEmpty().withMessage("La nota2 es obligatoria")
    .toFloat()
    .isFloat({ min: 0, max: 10 }).withMessage("La nota2 debe ser un número entre 0 y 10"),

  body("nota3")
    .notEmpty().withMessage("La nota3 es obligatoria")
    .toFloat()
    .isFloat({ min: 0, max: 10 }).withMessage("La nota3 debe ser un número entre 0 y 10"),
];

//GET todos los alumnos
router.get("/", async (req, res) => {
  const sql = `
    SELECT a.id, a.nombre, m.nombre AS materia, a.nota1, a.nota2, a.nota3
    FROM alumnos a
    JOIN materias m ON a.ID_materia = m.id
    ORDER BY a.nombre
  `;
  const [rows] = await db.execute(sql);
  res.json({ success: true, data: rows });
});

//GET alumno por id
router.get("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute("SELECT * FROM alumnos WHERE id = ?", [id]);
  if (rows.length === 0) return res.status(404).json({ success: false, message: "Alumno no encontrado" });
  res.json({ success: true, data: rows[0] });
});

//crear alumno
router.post("/", validarAlumno, verificarValidaciones, async (req, res) => {
  const { nombre, ID_materia, nota1, nota2, nota3 } = req.body;
  const [result] = await db.execute(
    "INSERT INTO alumnos (nombre, ID_materia, nota1, nota2, nota3) VALUES (?, ?, ?, ?, ?)",
    [nombre, ID_materia, nota1, nota2, nota3]
  );
  res.status(201).json({ success: true, data: { id: result.insertId, nombre, ID_materia, nota1, nota2, nota3 } });
});

//modificar alumno
router.put("/:id", validarId, validarAlumno, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [existe] = await db.execute("SELECT id FROM alumnos WHERE id = ?", [id]);
  if (existe.length === 0) {
    return res.status(404).json({ success: false, message: "Alumno no encontrado" });
  }

  const { nombre, ID_materia, nota1, nota2, nota3 } = req.body;
  await db.execute(
    "UPDATE alumnos SET nombre = ?, ID_materia = ?, nota1 = ?, nota2 = ?, nota3 = ? WHERE id = ?",
    [nombre, ID_materia, nota1, nota2, nota3, id]
  );
  res.json({ success: true, data: { id, nombre, ID_materia, nota1, nota2, nota3 } });
});

//eliminar alumno
router.delete("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [existe] = await db.execute("SELECT id FROM alumnos WHERE id = ?", [id]);
  if (existe.length === 0) {
    return res.status(404).json({ success: false, message: "Alumno no encontrado" });
  }

  await db.execute("DELETE FROM alumnos WHERE id = ?", [id]);
  res.json({ success: true, data: { id } });
});

export default router;
