const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../database/urban_style.db');
const schemaPath = path.join(__dirname, '../database/schema.sql');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='usuarios'", (err, row) => {
            if (!row) {
                console.log('Tables not found. Executing schema.sql...');
                const schema = fs.readFileSync(schemaPath, 'utf8');
                db.exec(schema, (err) => {
                    if (err) {
                        console.error('Error executing schema:', err.message);
                    } else {
                        console.log('Schema executed successfully.');
                    }
                });
            }
        });
    }
});

module.exports = db;
