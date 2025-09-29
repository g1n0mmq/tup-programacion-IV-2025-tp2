import express from "express";
import { db } from "./db.js";
import { param, body, validationResult } from "express-validator";

const router = express.Router();

// Validar ID 
const validarId = param("id")
  .isInt({ min: 1 }).withMessage("El id debe ser un número entero válido");

const validarFigura = [
  body("base")
    .isFloat({ min: 0.1 }).withMessage("La base debe ser un número mayor a 0"),
  body("altura")
    .isFloat({ min: 0.1 }).withMessage("La altura debe ser un número mayor a 0"),
];

function verificarValidaciones(req, res, next) {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({ success: false, errores: errores.array() });
  }
  next();
}

// GET todas las figuras
router.get("/", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM figuras ORDER BY id DESC");
  res.json({ success: true, data: rows });
});

// GET una figura por id
router.get("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute("SELECT * FROM figuras WHERE id = ?", [id]);

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Figura no encontrada" });
  }

  res.json({ success: true, data: rows[0] });
});

// Crear figura
router.post("/", validarFigura, verificarValidaciones, async (req, res) => {
  const { base, altura } = req.body;

  const perimetro = (base + altura) * 2;
  const superficie = base * altura;

  const [result] = await db.execute(
    "INSERT INTO figuras (base, altura, perimetro, superficie) VALUES (?, ?, ?, ?)",
    [base, altura, perimetro, superficie]
  );

  res.json({
    success: true,
    data: { id: result.insertId, base, altura, perimetro, superficie }
  });
});

// Actualizar figura
router.put("/:id", validarId, validarFigura, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);
  const { base, altura } = req.body;

  const perimetro = (base + altura) * 2;
  const superficie = base * altura;

  const [rows] = await db.execute("SELECT * FROM figuras WHERE id = ?", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Figura no encontrada" });
  }

  await db.execute(
    "UPDATE figuras SET base=?, altura=?, perimetro=?, superficie=? WHERE id=?",
    [base, altura, perimetro, superficie, id]
  );

  res.json({ success: true, data: { id, base, altura, perimetro, superficie } });
});

// Eliminar figura
router.delete("/:id", validarId, verificarValidaciones, async (req, res) => {
  const id = Number(req.params.id);

  const [rows] = await db.execute("SELECT * FROM figuras WHERE id = ?", [id]);
  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Figura no encontrada" });
  }

  await db.execute("DELETE FROM figuras WHERE id = ?", [id]);
  res.json({ success: true, data: { id } });
});

export default router;
