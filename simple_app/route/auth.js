const express = require('express');
const router = express.Router();
const User = require('../models/user');

// Register
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = new User({ username, password });
    await user.save();
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    req.session.userId = user._id;
    //update cookies
    res.cookie('sid', req.sessionID, {
      httpOnly: true,
      secure: false,//
      maxAge: 1000*60*60,
    });

    res.json({ message: 'Logged in' });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    //clear cookies sid
    res.clearCookie('sid');
    
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

router.get('/profile', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
    ;
  }  
  const user = await User.findById(req.session.userId).select('-password');
  res.json(user);
});

module.exports = router;
