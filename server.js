const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { getConnection } = require("./db");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

/* ================= USER REGISTER ================= */
app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const conn = await getConnection();

        await conn.execute(
            `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
            [name, email, password]
        );

        res.json({ message: "User registered successfully" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

/* ================= LOGIN ================= */
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const conn = await getConnection();

        const [rows] = await conn.execute(
            `SELECT * FROM users WHERE email = ? AND password = ?`,
            [email, password]
        );

        if (rows.length > 0) {
            res.json({ message: "Login successful" });
        } else {
            res.status(401).json({ message: "Invalid credentials" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ================= ADD PET ================= */
app.post("/addPet", async (req, res) => {
    const { name, type, age, ownerEmail } = req.body;

    try {
        const conn = await getConnection();

        await conn.execute(
            `INSERT INTO pets (name, type, age, ownerEmail) VALUES (?, ?, ?, ?)`,
            [name, type, age, ownerEmail]
        );

        res.json({ message: "Pet added successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ================= BOOK APPOINTMENT ================= */
app.post("/bookAppointment", async (req, res) => {
    const { userEmail, pet, service, date, time, petName, phone } = req.body;

    try {
        const conn = await getConnection();

        await conn.execute(
            `INSERT INTO bookings 
            (userEmail, pet, service, date, time, petName, phone, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
            [userEmail, pet, service, date, time, petName, phone]
        );

        res.json({ message: "Booking successful" });

    } catch (err) {
        console.error("BOOKING ERROR:", err); // 🔥 important for debugging
        res.status(500).json({ error: err.message });
    }
});

/* ================= GET APPOINTMENTS ================= */
app.get("/appointments/:email", async (req, res) => {
    const email = req.params.email;

    try {
        const conn = await getConnection();

        const [rows] = await conn.execute(
            `SELECT * FROM bookings WHERE userEmail = ?`,
            [email]
        );

        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ================= UPDATE STATUS ================= */
app.put("/updateStatus/:id", async (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    try {
        const conn = await getConnection();

        await conn.execute(
            `UPDATE bookings SET status = ? WHERE id = ?`,
            [status, id]
        );

        res.json({ message: "Status updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ================= DELETE APPOINTMENT ================= */
app.delete("/deleteAppointment/:id", async (req, res) => {
    const id = req.params.id;

    try {
        const conn = await getConnection();

        await conn.execute(
            `DELETE from bookings WHERE id = ?`,
            [id]
        );

        res.json({ message: "Deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ================= ADD REVIEW ================= */
app.post("/addReview", async (req, res) => {
    const { ownerEmail, rating, comment } = req.body;

    try {
        const conn = await getConnection();

        await conn.execute(
            `INSERT INTO reviews (ownerEmail, rating, comment) VALUES (?, ?, ?)`,
            [ownerEmail, rating, comment]
        );

        res.json({ message: "Review added" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ================= RESET PASSWORD ================= */
app.post("/resetPassword", async (req, res) => {
    const { email, newPassword } = req.body;

    try {
        const conn = await getConnection();

        await conn.execute(
            `UPDATE users SET password = ? WHERE email = ?`,
            [newPassword, email]
        );

        res.json({ message: "Password updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* ================= START SERVER ================= */
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});