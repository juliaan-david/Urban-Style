const db = require('./db');
const bcrypt = require('bcrypt');

async function migrate() {
    db.serialize(async () => {
        // Ensure stock and activo columns exist
        db.run("ALTER TABLE productos ADD COLUMN stock INTEGER DEFAULT 15", (err) => {
            if (!err) console.log("Added stock column");
        });
        db.run("ALTER TABLE productos ADD COLUMN activo INTEGER DEFAULT 1", (err) => {
            if (!err) console.log("Added activo column");
        });

        // Set sample stock values
        db.run("UPDATE productos SET stock = 0, activo = 0 WHERE id = 3");
        db.run("UPDATE productos SET stock = 3 WHERE id = 4");
        db.run("UPDATE productos SET stock = 18 WHERE id NOT IN (3, 4)");

        // Update Julian to admin
        db.run("UPDATE usuarios SET rol = 'admin' WHERE id = 1 OR email = 'judari42307@gmail.com'", function(err) {
            console.log("Updated Julian to admin, changes:", this.changes);
        });

        // Insert or update admin user
        const adminHash = await bcrypt.hash('admin123', 10);
        db.get("SELECT id FROM usuarios WHERE email = 'admin@urbanstyle.com'", (err, row) => {
            if (!row) {
                db.run("INSERT INTO usuarios (nombre, email, password, rol) VALUES ('Administrador General', 'admin@urbanstyle.com', ?, 'admin')", [adminHash], () => {
                    console.log("Created admin@urbanstyle.com (admin123)");
                });
            } else {
                db.run("UPDATE usuarios SET rol = 'admin', password = ? WHERE email = 'admin@urbanstyle.com'", [adminHash]);
            }
        });

        // Insert or update auxiliar user
        const auxHash = await bcrypt.hash('auxiliar123', 10);
        db.get("SELECT id FROM usuarios WHERE email = 'auxiliar@urbanstyle.com'", (err, row) => {
            if (!row) {
                db.run("INSERT INTO usuarios (nombre, email, password, rol) VALUES ('Auxiliar Inventario', 'auxiliar@urbanstyle.com', ?, 'auxiliar')", [auxHash], () => {
                    console.log("Created auxiliar@urbanstyle.com (auxiliar123)");
                });
            } else {
                db.run("UPDATE usuarios SET rol = 'auxiliar', password = ? WHERE email = 'auxiliar@urbanstyle.com'", [auxHash]);
            }
        });

        setTimeout(() => {
            db.all("SELECT id, nombre, email, rol FROM usuarios WHERE rol IN ('admin', 'auxiliar')", (err, rows) => {
                console.log("Admin / Auxiliar users:", rows);
            });
            db.all("SELECT id, nombre, precio, stock, activo FROM productos", (err, rows) => {
                console.log("Products count:", rows.length);
                console.log("Sample products:", rows.slice(0, 4));
            });
        }, 800);
    });
}

migrate();
