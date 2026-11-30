const db = require('./db');
const bcrypt = require('bcrypt');

const email = 'test@test.com';
const password = 'password123';

bcrypt.hash(password, 10, (err, hash) => {
    if (err) throw err;
    db.run("INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)", ['Test User', email, hash], function(err) {
        if (err) {
            console.error(err.message);
        } else {
            console.log(`Test user inserted.`);
        }
    });
});
