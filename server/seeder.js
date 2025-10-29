// server/seeder.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const bcrypt = require('bcryptjs'); // <-- 1. IMPORT BCRYPT

// Load models
const User = require('./models/User');
const Calendar = require('./models/Calendar');

// Load .env vars
dotenv.config();

const importData = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Calendar.deleteMany();

    console.log('Data clearing complete...');

    // --- 2. HASH THE PASSWORD ---
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const createdUser = await User.create({
      username: 'roommate1',
      password: hashedPassword, // <-- 3. SAVE THE HASHED PASSWORD
    });

    console.log('User created:', createdUser.username);

    // --- EVENT DATA ---
    const allDayStart = new Date().toISOString().split('T')[0];
    const timedStart = new Date();
    timedStart.setHours(14, 0, 0, 0);
    const timedEnd = new Date(timedStart);
    timedEnd.setHours(timedStart.getHours() + 1);

    const createdCalendar = await Calendar.create({
      name: 'Roommate Calendar',
      members: [createdUser._id],
      events: [
        {
          title: 'Take out the trash',
          start: allDayStart,
          allDay: true,
        },
        {
          title: 'Groceries (Timed)',
          start: timedStart,
          end: timedEnd,
          allDay: false,
        },
      ],
    });

    console.log('Calendar created:', createdCalendar.name);
    console.log('Data Imported Successfully!');
    process.exit();

  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();