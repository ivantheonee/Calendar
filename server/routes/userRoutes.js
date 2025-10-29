// server/routes/userRoutes.js
const { protect } = require('../middleware/authMiddleware');
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Import your User model

const router = express.Router();

// --- SIGNUP ENDPOINT ---
// Endpoint: POST /api/users/signup
router.post('/signup', async (req, res) => {
  const { username, password } = req.body;

  try {
    // 1. Check if user already exists
    const userExists = await User.findOne({ username });
    if (userExists) {
      return res.status(400).json({ message: 'Username already taken' });
    }

    // 2. Hash the password
    // 'salt' adds random characters to the password before hashing
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Create the new user in the database
    const newUser = await User.create({
      username: username,
      password: hashedPassword,
    });

    // 4. Create a JWT token for the new user
    const token = jwt.sign(
      { id: newUser._id }, // This is the "payload"
      process.env.JWT_SECRET, // This is your secret key
      { expiresIn: '30d' } // The token expires in 30 days
    );

    // 5. Send the token back to the frontend
    res.status(201).json({
      token,
      username: newUser.username,
    });

 } catch (error) {
  console.error('SIGNUP ERROR:', error); // <-- ADD THIS LINE
  res.status(500).json({ message: 'Server error on signup', error: error.message });
}
});

// --- LOGIN ENDPOINT ---
// Endpoint: POST /api/users/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // 1. Find the user by username
    const user = await User.findOne({ username });

    // 2. Check if user exists AND if the passwords match
    // bcrypt.compare will hash the 'password' and see if it matches the
    // 'user.password' (the hashed one) from the database.
    if (user && (await bcrypt.compare(password, user.password))) {

      // 3. User is valid! Create a new token.
      const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      // 4. Send the token and user info back
      res.status(200).json({
        token,
        username: user.username,
      });

    } else {
      // User not found or password incorrect
      res.status(401).json({ message: 'Invalid username or password' });
    }

  // server/routes/userRoutes.js - NEW CATCH BLOCK
} catch (error) {
  console.error('SIGNUP ERROR:', error); // <-- ADD THIS LINE
  res.status(500).json({ message: 'Server error on signup', error: error.message });
}
});
router.get('/find', protect, async (req, res) => {
  // Get the username from a query parameter
  const { username } = req.query;

  try {
    const user = await User.findOne({ username }).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Send back the user's ID and username
    res.json({
      _id: user._id,
      username: user.username,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});

module.exports = router;