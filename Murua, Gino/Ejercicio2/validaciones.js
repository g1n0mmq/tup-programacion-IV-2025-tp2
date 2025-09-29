import { param, validationResult } from "express-validator";

export const validarId = param("id").isInt({ min: 1 }).withMessage("id invalido");

export const verificarValidaciones = (req, res, next) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Falla de validacion",
      errores: errores.array(),
    });
  }
  next();
};
