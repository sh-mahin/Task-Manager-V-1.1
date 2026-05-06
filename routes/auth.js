const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../db');
require('dotenv').config();

router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ msg: 'All fields required' });
  if (username.trim() === '' || email.trim() === '' || password.trim() === '') {
    return res.status(400).json({ msg: 'All fields required' });
  }
  if (password.length < 6) return res.status(400).json({ msg: 'Password must be at least 6 characters' });

  // check unique username/email
  db.query('SELECT id FROM users WHERE email=? OR username=?', [email, username], async (err, results) => {
    if (err) return res.status(500).json({ msg: 'Database error' });
    if (results && results.length > 0) return res.status(409).json({ msg: 'Username or email already taken' });

    try {
      const hash = await bcrypt.hash(password, 10);
      db.query('INSERT INTO users (username,email,password) VALUES (?,?,?)', [username, email, hash], (insertErr) => {
        if (insertErr) return res.status(500).json({ msg: 'Failed to register user' });
        res.status(201).json({ msg: 'User registered' });
      });
    } catch (e) {
      return res.status(500).json({ msg: 'Server error' });
    }
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ msg: 'All fields required' });
  db.query('SELECT * FROM users WHERE email=?', [email], async (err, result) => {
    if (err) return res.status(500).json({ msg: 'Database error' });
    if (!result || result.length === 0) return res.status(400).json({ msg: 'User not found' });

    const user = result[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: 'Wrong password' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
    res.json({ token });
  });
});

router.post('/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ msg: 'Email required' });

  db.query('SELECT id FROM users WHERE email=?', [email], (err, result) => {
    if (err) return res.status(500).json({ msg: 'Database error' });
    if (!result || result.length === 0) return res.status(400).json({ msg: 'User not found' });

    const userId = result[0].id;
    const token = crypto.randomBytes(3).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    db.query(
      'DELETE FROM reset_tokens WHERE user_id=?',
      [userId],
      (deleteErr) => {
        if (deleteErr) return res.status(500).json({ msg: 'Failed to create reset code' });

        db.query(
          'INSERT INTO reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
          [userId, token, expiresAt],
          (insertErr) => {
            if (insertErr) return res.status(500).json({ msg: 'Failed to create reset code' });

            // In a real app, this token would be sent by email.
            res.json({ msg: 'Reset code created', resetCode: token });
          }
        );
      }
    );
  });
});

router.post('/reset-password', async (req, res) => {
  const { email, code, newPassword } = req.body;
  if (!email || !code || !newPassword) return res.status(400).json({ msg: 'All fields required' });
  if (newPassword.length < 6) return res.status(400).json({ msg: 'Password must be at least 6 characters' });

  db.query('SELECT id FROM users WHERE email=?', [email], (err, userResult) => {
    if (err) return res.status(500).json({ msg: 'Database error' });
    if (!userResult || userResult.length === 0) return res.status(400).json({ msg: 'User not found' });

    const userId = userResult[0].id;
    db.query(
      'SELECT id, expires_at FROM reset_tokens WHERE user_id=? AND token=?',
      [userId, code],
      async (tokenErr, tokenResult) => {
        if (tokenErr) return res.status(500).json({ msg: 'Database error' });
        if (!tokenResult || tokenResult.length === 0) return res.status(400).json({ msg: 'Invalid reset code' });

        const expiresAt = new Date(tokenResult[0].expires_at);
        if (expiresAt.getTime() < Date.now()) return res.status(400).json({ msg: 'Reset code expired' });

        const hash = await bcrypt.hash(newPassword, 10);
        db.query(
          'UPDATE users SET password=? WHERE id=?',
          [hash, userId],
          (updateErr) => {
            if (updateErr) return res.status(500).json({ msg: 'Failed to reset password' });

            db.query('DELETE FROM reset_tokens WHERE user_id=?', [userId], () => {
              res.json({ msg: 'Password reset successful' });
            });
          }
        );
      }
    );
  });
});

module.exports = router;
