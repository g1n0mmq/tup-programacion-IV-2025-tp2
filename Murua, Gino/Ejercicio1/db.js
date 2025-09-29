import mysql from "mysql2/promise";

export let db;

export async function conectarDB() {
  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });
    console.log("Base de datos conectada");
  } catch (error) {
    console.log("Error al conectar con la Base de datos", error);
    process.exit(1);
  }
}
