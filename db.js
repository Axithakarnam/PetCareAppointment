const mysql = require("mysql2/promise");

async function getConnection() {
    return await mysql.createConnection({
        host: "localhost",
        user: "root",
        password: "Lavanya_0105",
        database: "petcare"
    });
}

module.exports = { getConnection };