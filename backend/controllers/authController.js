const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      passwordHash: password, // Will be hashed in the pre-save hook
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  console.time('Tempo_Total_Login');
  try {
    const { email, password } = req.body;

    console.time('Tempo_Query_Mongo');
    const user = await User.findOne({ email });
    console.timeEnd('Tempo_Query_Mongo');

    if (user && (await user.matchPassword(password))) {
      // Record login security info
      const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'] || 'Unknown';
      
      user.loginHistory.push({ ipAddress, userAgent });
      
      if (user.loginHistory.length > 10) {
        user.loginHistory.shift();
      }
      
      console.time('Tempo_Save_Log');
      await user.save();
      console.timeEnd('Tempo_Save_Log');

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
      console.timeEnd('Tempo_Total_Login');
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
      console.timeEnd('Tempo_Total_Login');
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
    console.timeEnd('Tempo_Total_Login');
  }
};

module.exports = {
  registerUser,
  loginUser
};
