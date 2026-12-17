
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

// ================= CORS CONFIGURATION =================

const allowedOrigins = [
    "http://localhost:5173",
    "https://career-track-khaki.vercel.app"
];

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json());

const PORT = process.env.PORT || 5000;

// ================= DATABASE HELPERS =================

function query(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (error, rows) => {
            if (error) reject(error);
            else resolve(rows);
        });
    });
}

function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (error, row) => {
            if (error) reject(error);
            else resolve(row);
        });
    });
}

function execute(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (error) {
            if (error) reject(error);
            else resolve({
                id: this.lastID,
                changes: this.changes
            });
        });
    });
}

function asyncRoute(handler) {
    return (req, res, next) => {
        Promise.resolve(handler(req, res, next)).catch(next);
    };
}

// ================= HOME AND HEALTH =================

app.get("/", (req, res) => {
    res.json({ message: "Welcome to CareerTrack API" });
});

app.get("/api/health", (req, res) => {
    res.json({ status: "OK" });
});

// ================= APPLICATIONS =================

// GET all applications
app.get("/api/applications", asyncRoute(async (req, res) => {
    const rows = await query(`
        SELECT a.*, c.name AS company_name
        FROM applications a
        LEFT JOIN companies c ON a.company_id = c.id
        ORDER BY a.id DESC
    `);

    res.json(rows);
}));

// GET application by ID
app.get("/api/applications/:id", asyncRoute(async (req, res) => {
    const row = await get(
        "SELECT * FROM applications WHERE id = ?",
        [req.params.id]
    );

    if (!row) {
        return res.status(404).json({
            error: "Application not found"
        });
    }

    res.json(row);
}));

// CREATE application
app.post("/api/applications", asyncRoute(async (req, res) => {
    const {
        company_id,
        role,
        status,
        applied_date,
        job_type,
        notes
    } = req.body;

    if (!role || !role.trim() || !applied_date) {
        return res.status(400).json({
            error: "Role and application date are required."
        });
    }

    const result = await execute(`
        INSERT INTO applications
        (company_id, role, status, applied_date, job_type, notes)
        VALUES (?, ?, ?, ?, ?, ?)
    `, [
        company_id || null,
        role.trim(),
        status || "Applied",
        applied_date,
        job_type || "",
        notes || ""
    ]);

    res.status(201).json({
        message: "Application added successfully",
        id: result.id
    });
}));

// UPDATE application
app.put("/api/applications/:id", asyncRoute(async (req, res) => {
    const {
        company_id,
        role,
        status,
        applied_date,
        job_type,
        notes
    } = req.body;

    if (!role || !role.trim() || !applied_date) {
        return res.status(400).json({
            error: "Role and application date are required."
        });
    }

    const result = await execute(`
        UPDATE applications
        SET company_id = ?, role = ?, status = ?,
            applied_date = ?, job_type = ?, notes = ?
        WHERE id = ?
    `, [
        company_id || null,
        role.trim(),
        status || "Applied",
        applied_date,
        job_type || "",
        notes || "",
        req.params.id
    ]);

    if (!result.changes) {
        return res.status(404).json({
            error: "Application not found"
        });
    }

    res.json({
        message: "Application updated successfully"
    });
}));

// DELETE application
app.delete("/api/applications/:id", asyncRoute(async (req, res) => {
    const result = await execute(
        "DELETE FROM applications WHERE id = ?",
        [req.params.id]
    );

    if (!result.changes) {
        return res.status(404).json({
            error: "Application not found"
        });
    }

    res.json({
        message: "Application deleted successfully"
    });
}));

// ================= COMPANIES =================

// GET all companies
app.get("/api/companies", asyncRoute(async (req, res) => {
    const rows = await query(
        "SELECT * FROM companies ORDER BY id DESC"
    );

    res.json(rows);
}));

// CREATE company
app.post("/api/companies", asyncRoute(async (req, res) => {
    const { name, website, location } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            error: "Company name is required."
        });
    }

    const result = await execute(
        "INSERT INTO companies (name, website, location) VALUES (?, ?, ?)",
        [name.trim(), website || "", location || ""]
    );

    res.status(201).json({
        message: "Company added successfully",
        id: result.id
    });
}));

// UPDATE company
app.put("/api/companies/:id", asyncRoute(async (req, res) => {
    const { name, website, location } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({
            error: "Company name is required."
        });
    }

    const result = await execute(
        "UPDATE companies SET name = ?, website = ?, location = ? WHERE id = ?",
        [name.trim(), website || "", location || "", req.params.id]
    );

    if (!result.changes) {
        return res.status(404).json({
            error: "Company not found"
        });
    }

    res.json({
        message: "Company updated successfully"
    });
}));

// DELETE company
app.delete("/api/companies/:id", asyncRoute(async (req, res) => {
    const result = await execute(
        "DELETE FROM companies WHERE id = ?",
        [req.params.id]
    );

    if (!result.changes) {
        return res.status(404).json({
            error: "Company not found"
        });
    }

    res.json({
        message: "Company deleted successfully"
    });
}));

// ================= INTERVIEW NOTES =================

// GET all notes
app.get("/api/notes", asyncRoute(async (req, res) => {
    const rows = await query(`
        SELECT n.*, a.role, c.name AS company_name
        FROM notes n
        LEFT JOIN applications a ON n.application_id = a.id
        LEFT JOIN companies c ON a.company_id = c.id
        ORDER BY n.id DESC
    `);

    res.json(rows);
}));

// CREATE note
app.post("/api/notes", asyncRoute(async (req, res) => {
    const { application_id, content } = req.body;

    if (!content || !content.trim()) {
        return res.status(400).json({
            error: "Note content is required."
        });
    }

    const result = await execute(
        "INSERT INTO notes (application_id, content) VALUES (?, ?)",
        [application_id || null, content.trim()]
    );

    res.status(201).json({
        message: "Note added successfully",
        id: result.id
    });
}));

// UPDATE note
app.put("/api/notes/:id", asyncRoute(async (req, res) => {
    const { application_id, content } = req.body;

    if (!content || !content.trim()) {
        return res.status(400).json({
            error: "Note content is required."
        });
    }

    const result = await execute(
        "UPDATE notes SET application_id = ?, content = ? WHERE id = ?",
        [application_id || null, content.trim(), req.params.id]
    );

    if (!result.changes) {
        return res.status(404).json({
            error: "Note not found"
        });
    }

    res.json({
        message: "Note updated successfully"
    });
}));

// DELETE note
app.delete("/api/notes/:id", asyncRoute(async (req, res) => {
    const result = await execute(
        "DELETE FROM notes WHERE id = ?",
        [req.params.id]
    );

    if (!result.changes) {
        return res.status(404).json({
            error: "Note not found"
        });
    }

    res.json({
        message: "Note deleted successfully"
    });
}));

// ================= ERROR HANDLER =================

app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        error: "Internal server error",
        details: process.env.NODE_ENV === "development"
            ? error.message
            : undefined
    });
});

// ================= START SERVER =================

app.listen(PORT, () => {
    console.log(`CareerTrack API running at http://localhost:${PORT}`);
});
