import express from "express";
import { db } from "./db.js";
import { validarId, verificarValidaciones } from "./validaciones.js";
import { body } from "express-validator";

const router = express.Router();

// Validacion para materias
const validarMateria = [
  body("nombre")
    .notEmpty().withMessage("El nombre es obligatorio")
    .isLength({ max: 50 }).withMessage("El nombre no debe exceder los 50 caracteres")
    .matches(/^[a-zA-Z\sáéíóúÁÉÍÓÚñÑ]+$/).withMessage("El nombre solo puede contener letras y espacios")
    .custom(async (value, { req }) => {
      // Evitar duplicados 
      const [rows] = await db.execute("SELECT * FROM materias WHERE nombre = ?", [value]);
      if (rows.length > 0) {
        if (req.params.id && rows[0].id == req.params.id) {
          return true;
        }
        return Promise.reject("Ya existe una materia con ese nombre");
      }
    }),
];

// GET todas las materias
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM materias");
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(404).json({ success: false, message: "Error al obtener materias", error });
  }
});

// GET materia por id
router.get("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const [rows] = await db.execute("SELECT * FROM materias WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: "Materia no encontrada" });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error al buscar materia", error });
  }
});

// Crear materia
router.post("/", validarMateria, verificarValidaciones, async (req, res) => {
  const { nombre } = req.body;
  try {
    const [result] = await db.execute("INSERT INTO materias (nombre) VALUES (?)", [nombre]);
    res.status(201).json({ success: true, data: { id: result.insertId, nombre } });
  } catch (error) {
    res.status(404).json({ success: false, message: "Error al crear materia", error });
  }
});

// Modificar materia
router.put("/:id", validarId, validarMateria, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const { nombre } = req.body;
  try {
    // función que verifica si la materia existe
    const [rows] = await db.execute("SELECT * FROM materias WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: "Materia no encontrada" });

    await db.execute("UPDATE materias SET nombre = ? WHERE id = ?", [nombre, id]);
    res.json({ success: true, data: { id, nombre } });
  } catch (error) {
    res.status(404).json({ success: false, message: "Error al modificar materia", error });
  }
});

// Eliminar materia
router.delete("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  try {
    // función que verifica si hay alumnos inscriptos en la materia
    const [inscripciones] = await db.execute("SELECT * FROM alumnos WHERE materia_id = ?", [id]);
    if (inscripciones.length > 0) {
      return res.status(400).json({
        success: false,
        message: "No se puede eliminar la materia porque tiene alumnos inscriptos",
      });
    }
    
    const [result] = await db.execute("DELETE FROM materias WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Materia no encontrada" });
    }
    res.json({ success: true, data: { id } });
  } catch (error) {
    res.status(404).json({ success: false, message: "Error al eliminar materia", error });
  }
});

export default router;
