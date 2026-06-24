// Dependencies
const express = require("express");
const mysql = require("mysql2");
const dotenv = require("dotenv");

// Ladet die Enviroment-Variablen aus der .env
dotenv.config();

// Stellt eine Express-Anwendung bereit
const app = express();

// Holt den Port aus der .env
const port = process.env.PORT;

// Keine Ahnung
app.set("view engine", "ejs");

// Stellt statische Dateien bereit
app.use(express.static("public"));

// Macht Formulardaten aus POST-Requests unter req.body verfügbar
app.use(express.urlencoded({ extended: false }));

// Stellt eine Verbindung zur Datenbank her
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// Verbindet sich mit der Datenbank
db.connect((err) => {
    if (err) {
        console.error("MySQL-Verbindungsfehler: " + err);
        return;
    }

    console.log("Verbunden mit MySQL");
});

// Startseite mit Formular
app.get("/", (req, res) => {
    res.render("index");
});

// Wird ausgeführt, wenn das Formular abgeschickt wird
app.post("/senden", (req, res) => {
    // Verarbeitung der Formulardaten
    const name = req.body.name;
    const email = req.body.email;
    const nachricht = req.body.nachricht;

    // Daten in MySQL bearbeiten
    const sql = `
        INSERT INTO anmeldungen (name, email, nachricht)
        VALUES (?, ?, ?)
    `;

    // Die Query ausführen und die Daten speichern
    db.query(sql, [name, email, nachricht], (err, result) => {
        if (err) {
            console.error(err);
            return res.send("Fehler beim Speichern");
        }

        // Zurück zur Startseite
        res.redirect("/");
    });
});

// Holt die Daten von der DB
app.get("/admin", (req, res) => {
    const sql = `
        SELECT * FROM anmeldungen
        ORDER BY angemeldet_am DESC
    `;

    db.query(sql, (err, anmeldungen) => {
        if (err) {
            console.error(err);
            return res.send("Fehler beim Laden")
        }

        res.render("admin", {
            anmeldungen: anmeldungen
        });
    });
});

// Löscht Daten aus der DB
app.post("/admin/delete/:id", (req, res) => {
    const id = req.params.id;

    const sql = `
        DELETE FROM anmeldungen
        WHERE id = ?
    `;

    db.query(sql, [id], (err) => {
        if (err) {
            console.error(err);
            return res.send("Fehler beim Löschen");
        }

        res.redirect("/admin");
    });
});

app.listen(port, () => {
    console.log(`Server läuft auf http://localhost:${port}`);
});
