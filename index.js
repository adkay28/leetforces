require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");
const app = express();
const quesSchema = require("./schema.js");
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

app.get("/", (req, res) => {
  return res.send("Hello World");
});

// GET all problems
app.get("/api/problems", async (req, res) => {
  try {
    const [results] = await pool.query(
      "SELECT q_id, title, difficulty FROM QUESTIONS ORDER BY q_id",
    );

    return res.status(200).json(results);
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

// GET a specific problem
app.get("/api/problems/:id", async (req, res) => {
  const { id } = req.params;

  if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({
      error: "Invalid problem ID",
    });
  }

  try {
    const [results] = await pool.execute(
      "SELECT * FROM QUESTIONS WHERE q_id = ?",
      [id],
    );

    if (results.length === 0) {
      return res.status(404).json({
        error: "No Match Found",
      });
    }

    return res.status(200).json(results[0]);
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

// POST a new problem
app.post("/api/problems", async (req, res) => {
  const { error, value } = quesSchema.required().validate(req.body);

  if (error) {
    return res.status(400).json({
      error: error.message,
    });
  }

  const q = `
        INSERT INTO QUESTIONS (
            title,
            descrip,
            constraints,
            image_link,
            time_lim_ms,
            space_lim_mb,
            difficulty
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

  const values = [
    value.title,
    value.descrip,
    value.constraints,
    value.image_link ?? null,
    value.time_lim_ms,
    value.space_lim_mb,
    value.difficulty,
  ];

  try {
    const [result] = await pool.execute(q, values);

    return res.status(201).json({
      message: "Problem created successfully",
      q_id: result.insertId,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Could not create question",
    });
  }
});

app.use((req, res) => {
  return res.status(404).json({
    error: "Page not found",
  });
});

app.listen(8080, () => {
  console.log("Listening on port 8080");
});
