import express from "express";
import { conectarDB } from "./db.js";
import figurasRouter from "./figuras.js";

await conectarDB();

const app = express();
const port = 5000;

app.use(express.json());

app.use("/figuras", figurasRouter);

app.get("/", (req, res) => {
  res.send("Servidor funcionando correctamente");
});

app.listen(port, () => {
  console.log(`Servidor funcionando en http://localhost:${port}`);
});