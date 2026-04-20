const pool = require('../db');

exports.getRecurring = async (req, res) => {
    try {
        const recurring = await pool.query(
            'SELECT * FROM recurring_transactions WHERE user_id = $1 ORDER BY start_date DESC',
            [req.user.id]
        );
        res.json(recurring.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.createRecurring = async (req, res) => {
    try {
        const { title, amount, type, category, start_date, frequency } = req.body;
        const next_date = start_date;
        const newRecurring = await pool.query(
            'INSERT INTO recurring_transactions (user_id, title, amount, type, category, start_date, frequency, next_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
            [req.user.id, title, amount, type, category, start_date, frequency, next_date]
        );
        res.json(newRecurring.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.deleteRecurring = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM recurring_transactions WHERE id = $1 AND user_id = $2', [id, req.user.id]);
        res.json({ message: 'Recurring transaction deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.processDue = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        const dueTransactions = await pool.query(
            'SELECT * FROM recurring_transactions WHERE user_id = $1 AND next_date <= $2',
            [req.user.id, today]
        );

        for (let recur of dueTransactions.rows) {
            await pool.query(
                'INSERT INTO expenses (user_id, title, amount, type, category, date) VALUES ($1, $2, $3, $4, $5, $6)',
                [recur.user_id, recur.title, recur.amount, recur.type, recur.category, recur.next_date]
            );

            const currentNextDate = new Date(recur.next_date);
            currentNextDate.setMonth(currentNextDate.getMonth() + 1);
            const newNextDate = currentNextDate.toISOString().split('T')[0];

            await pool.query(
                'UPDATE recurring_transactions SET next_date = $1 WHERE id = $2',
                [newNextDate, recur.id]
            );
        }

        res.json({ message: 'Processed', count: dueTransactions.rows.length });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
