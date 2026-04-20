require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Routes will be added here
const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');
const recurringRoutes = require('./routes/recurring');

app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/recurring', recurringRoutes);

app.get('/', (req, res) => {
  res.send('Expense Tracker API is running.');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
