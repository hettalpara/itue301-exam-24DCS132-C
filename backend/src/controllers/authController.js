const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function register(req, res, next) {
  try {
    const { name, email, phone, password } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const trimmedPhone = String(phone || '').trim();
    if (!/^[0-9+\-\s]{7,15}$/.test(trimmedPhone)) {
      return res.status(400).json({ message: 'Please provide a valid phone number.' });
    }

    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    // Always assign customer role on the server; ignore any client-supplied role
    const newUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: trimmedPhone,
      passwordHash,
      role: 'customer',
    });

    return res.status(201).json({
      message: 'Registration successful.',
      customer: newUser.toSafeObject(),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail) || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isPasswordValid = await bcrypt.compare(String(password), user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new Error('JWT_SECRET is not configured on the server.'));
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
      },
      secret,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
      }
    );

    const safeCustomer = user.toSafeObject();

    return res.status(200).json({
      message: 'Login successful.',
      token,
      role: safeCustomer.role,
      customer: safeCustomer,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
};
