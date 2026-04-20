const pool = require('../db');

exports.getExpenses = async (req, res) => {
    try {
        const expenses = await pool.query(
            'SELECT * FROM expenses WHERE user_id = $1 ORDER BY date DESC',
            [req.user.id]
        );
        res.json(expenses.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.createExpense = async (req, res) => {
    try {
        const { title, amount, category, date, type = 'expense' } = req.body;
        const newExpense = await pool.query(
            'INSERT INTO expenses (user_id, title, amount, type, category, date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [req.user.id, title, amount, type, category, date]
        );
        res.json(newExpense.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.updateExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, amount, category, date, type = 'expense' } = req.body;

        const expense = await pool.query('SELECT * FROM expenses WHERE id = $1 AND user_id = $2', [id, req.user.id]);
        if (expense.rows.length === 0) {
            return res.status(404).json({ error: 'Expense not found or unauthorized' });
        }

        const updatedExpense = await pool.query(
            'UPDATE expenses SET title = $1, amount = $2, type = $3, category = $4, date = $5 WHERE id = $6 AND user_id = $7 RETURNING *',
            [title, amount, type, category, date, id, req.user.id]
        );
        res.json(updatedExpense.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const expense = await pool.query('SELECT * FROM expenses WHERE id = $1 AND user_id = $2', [id, req.user.id]);
        if (expense.rows.length === 0) {
            return res.status(404).json({ error: 'Expense not found or unauthorized' });
        }

        await pool.query('DELETE FROM expenses WHERE id = $1', [id]);
        res.json({ message: 'Expense deleted' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
