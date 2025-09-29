import express from "express";
import { conectarDB } from "./db.js";
import materiasRouter from "./materias.js";
import alumnosRouter from "./alumnos.js";

await conectarDB();

const app = express();
const port = 5000;

app.use(express.json());

app.use("/materias", materiasRouter);
app.use("/alumnos", alumnosRouter);

app.get("/", (req, res) => {
  res.send("Servidor funcionando correctamente");
});

app.listen(port, () => {
  console.log(`Servidor funcionando en http://localhost:${port}`);
});
