// server/index.js
console.log('--- SERVER IS RESTARTING ---'); // <-- ADD THIS ON LINE 1

const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cors = require('cors');

const calendarRoutes = require('./routes/calendarRoutes');
const userRoutes = require('./routes/userRoutes'); // <-- 1. IMPORT

dotenv.config();
connectDB();

const app = express();
const PORT = 5001;

app.use(cors({
  origin: 'http://localhost:3000' 
}));

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello from the Shared Calendar API!');
});

// --- 3. USE THE NEW ROUTES ---
app.use('/api/users', userRoutes); 

app.use('/api/calendars', calendarRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});