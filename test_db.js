const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('DB Connection Error:', err.message);
    } else {
        console.log('DB Connection Success:', res.rows);
    }

    // also check if users table exists
    pool.query('SELECT count(*) FROM users', (err2, res2) => {
        if (err2) {
            console.error('Users Table Error:', err2.message);
        } else {
            console.log('Users Table exists, row count:', res2.rows[0].count);
        }
        pool.end();
    });
});
