const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fileManager = require('../services/fileManager');
const User = require('../models/User');

class AuthController {
  // Register new user
  async register(req, res, next) {
    try {
      const { username, password, name, email, role } = req.body;

      // Check if users file exists
      let users = fileManager.readJSON('users.json') || [];

      // Check if user already exists
      const existingUser = users.find(u => u.username === username);
      if (existingUser) {
        return res.status(400).json({ error: 'Username already exists' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create new user
      const newUser = new User({
        username,
        password: hashedPassword,
        name,
        email,
        role
      });

      users.push(newUser.toJSON());
      fileManager.writeJSON('users.json', users);

      // Generate JWT token
      const token = jwt.sign(
        { id: newUser.id, username: newUser.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: newUser.id,
          username: newUser.username,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Login user
  async login(req, res, next) {
    try {
      const { username, password } = req.body;

      // Get users
      const users = fileManager.readJSON('users.json') || [];

      // Find user
      const user = users.find(u => u.username === username);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Verify password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Logout (client-side token removal)
  async logout(req, res) {
    res.json({ message: 'Logout successful' });
  }

  // Verify token
  async verify(req, res) {
    try {
      const users = fileManager.readJSON('users.json') || [];
      const user = users.find(u => u.id === req.user.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  }
}

module.exports = new AuthController();
