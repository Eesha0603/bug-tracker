const express = require("express");
const path = require("path");
const db = require("./db");

require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.json());

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


// ==========================================
// HOME
// ==========================================

app.get("/", function (req, res) {

    res.sendFile(
        path.join(
            __dirname,
            "public",
            "login.html"
        )
    );

});


// ==========================================
// TEST DATABASE
// ==========================================

app.get("/api/test-db", async function (req, res) {

    try {

        const [rows] =
            await db.query(
                "SELECT 1 AS connected"
            );

        res.json({
            success: true,
            message: "MySQL database connected successfully!",
            result: rows[0]
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });

    }

});


// ==========================================
// GET ALL BUGS
// ==========================================

app.get("/api/bugs", async function (req, res) {

    try {

        const [rows] = await db.query(`
            SELECT
                id,
                bug_code AS bugCode,
                title,
                description,
                assignee,
                category,
                priority,
                status,
                created_at AS createdAt,
                updated_at AS updatedAt
            FROM bugs
            ORDER BY id DESC
        `);

        res.json(rows);

    } catch (error) {

        console.error("GET BUGS ERROR:", error);

        res.status(500).json({
            message: "Could not load bugs."
        });

    }

});


// ==========================================
// ADD NEW BUG
// ==========================================

app.post("/api/bugs", async function (req, res) {

    try {

        const {
            title,
            description,
            assignee,
            category,
            priority
        } = req.body;


        if (!title || !description) {

            return res.status(400).json({
                message: "Title and description are required."
            });

        }


        // Get next BUG number
        const [numberRows] = await db.query(`
            SELECT
                COALESCE(
                    MAX(
                        CAST(
                            SUBSTRING(bug_code, 5)
                            AS UNSIGNED
                        )
                    ),
                    0
                ) + 1 AS nextNumber
            FROM bugs
        `);


        const nextNumber =
            numberRows[0].nextNumber;


        const bugCode =
            "BUG-" +
            String(nextNumber).padStart(3, "0");


        const assignedDeveloper =
            assignee && assignee.trim() !== ""
                ? assignee.trim()
                : "Unassigned";


        const [result] = await db.execute(
            `
            INSERT INTO bugs
            (
                bug_code,
                title,
                description,
                assignee,
                category,
                priority,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, 'Open')
            `,
            [
                bugCode,
                title,
                description,
                assignedDeveloper,
                category,
                priority
            ]
        );


        const [rows] = await db.execute(
            `
            SELECT
                id,
                bug_code AS bugCode,
                title,
                description,
                assignee,
                category,
                priority,
                status,
                created_at AS createdAt,
                updated_at AS updatedAt
            FROM bugs
            WHERE id = ?
            `,
            [result.insertId]
        );


        res.status(201).json(rows[0]);

    } catch (error) {

        console.error("ADD BUG ERROR:", error);

        res.status(500).json({
            message: "Could not add bug."
        });

    }

});


// ==========================================
// UPDATE BUG
// ==========================================

app.put("/api/bugs/:id", async function (req, res) {

    try {

        const id = req.params.id;

        const {
            title,
            description,
            assignee,
            category,
            priority
        } = req.body;


        const assignedDeveloper =
            assignee && assignee.trim() !== ""
                ? assignee.trim()
                : "Unassigned";


        const [result] = await db.execute(
            `
            UPDATE bugs
            SET
                title = ?,
                description = ?,
                assignee = ?,
                category = ?,
                priority = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            `,
            [
                title,
                description,
                assignedDeveloper,
                category,
                priority,
                id
            ]
        );


        if (result.affectedRows === 0) {

            return res.status(404).json({
                message: "Bug not found."
            });

        }


        res.json({
            message: "Bug updated successfully."
        });

    } catch (error) {

        console.error("UPDATE BUG ERROR:", error);

        res.status(500).json({
            message: "Could not update bug."
        });

    }

});


// ==========================================
// CHANGE STATUS
// ==========================================

app.patch(
    "/api/bugs/:id/status",
    async function (req, res) {

        try {

            const id = req.params.id;

            const { status } = req.body;


            await db.execute(
                `
                UPDATE bugs
                SET
                    status = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
                `,
                [
                    status,
                    id
                ]
            );


            res.json({
                message: "Status updated."
            });

        } catch (error) {

            console.error(
                "STATUS ERROR:",
                error
            );


            res.status(500).json({
                message:
                    "Could not update status."
            });

        }

    }
);


// ==========================================
// DELETE BUG
// ==========================================

app.delete(
    "/api/bugs/:id",
    async function (req, res) {

        try {

            const id = req.params.id;


            const [result] =
                await db.execute(
                    "DELETE FROM bugs WHERE id = ?",
                    [id]
                );


            if (result.affectedRows === 0) {

                return res.status(404).json({
                    message: "Bug not found."
                });

            }


            res.json({
                message:
                    "Bug deleted successfully."
            });

        } catch (error) {

            console.error(
                "DELETE ERROR:",
                error
            );


            res.status(500).json({
                message:
                    "Could not delete bug."
            });

        }

    }
);


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, function () {

    console.log(
        `Server running at http://localhost:${PORT}`
    );

});