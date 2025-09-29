import express from "express";
import { conectarDB } from "./db.js";
import tareasRouter from "./tareas.js";

await conectarDB();

const app = express();
const port = 5000;

app.use(express.json());

app.use("/tareas", tareasRouter);

app.get("/", (req, res) => {
  res.send("Servidor funcionando correctamente");
});

app.listen(port, () => {
  console.log(`Servidor funcionando en http://localhost:${port}`);
});
