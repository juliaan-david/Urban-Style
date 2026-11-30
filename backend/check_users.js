const db = require('./db');
db.all("SELECT * FROM usuarios", (err, rows) => {
    if (err) console.error(err);
    else console.log(JSON.stringify(rows, null, 2));
});
