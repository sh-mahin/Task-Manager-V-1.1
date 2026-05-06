const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/admin');

const allowedStatuses = ['To Do', 'In Progress', 'Completed'];

router.post('/', auth, (req, res) => {
  const { title, description, status } = req.body;
  if (!title) return res.status(400).json({ msg: 'Title required' });
  if (title.trim() === '') return res.status(400).json({ msg: 'Title required' });
  if (status && !allowedStatuses.includes(status)) {
    return res.status(400).json({ msg: 'Invalid status' });
  }

  db.query(
    'INSERT INTO tasks (title,description,status,user_id) VALUES (?,?,?,?)',
    [title, description || null, status || 'To Do', req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ msg: 'Failed to create task' });
      res.status(201).json({ msg: 'Task added', taskId: result.insertId });
    }
  );
});

// get user's tasks, optional filter by status
router.get('/', auth, (req, res) => {
  const { status } = req.query;
  if (status) {
    db.query('SELECT * FROM tasks WHERE user_id=? AND status=?', [req.user.id, status], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Database error' });
      res.json(result);
    });
  } else {
    db.query('SELECT * FROM tasks WHERE user_id=?', [req.user.id], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Database error' });
      res.json(result);
    });
  }
});

// admin: view all tasks, optional filter
router.get('/all', auth, isAdmin, (req, res) => {
  const { status } = req.query;
  if (status) {
    db.query('SELECT * FROM tasks WHERE status=?', [status], (err, result) => {
      if (err) return res.status(500).json({ msg: 'Database error' });
      res.json(result);
    });
  } else {
    db.query('SELECT * FROM tasks', (err, result) => {
      if (err) return res.status(500).json({ msg: 'Database error' });
      res.json(result);
    });
  }
});

router.put('/:id', auth, (req, res) => {
  const { title, description, status } = req.body;
  if (title !== undefined && title.trim() === '') return res.status(400).json({ msg: 'Title cannot be empty' });
  if (status && !allowedStatuses.includes(status)) return res.status(400).json({ msg: 'Invalid status' });
  db.query(
    'UPDATE tasks SET title=?,description=?,status=? WHERE id=? AND user_id=?',
    [title, description, status, req.params.id, req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ msg: 'Failed to update task' });
      if (result && result.affectedRows === 0) return res.status(404).json({ msg: 'Task not found or not yours' });
      res.json({ msg: 'Updated' });
    }
  );
});

router.delete('/:id', auth, (req, res) => {
  db.query('DELETE FROM tasks WHERE id=? AND user_id=?', [req.params.id, req.user.id], (err, result) => {
    if (err) return res.status(500).json({ msg: 'Failed to delete task' });
    if (result && result.affectedRows === 0) return res.status(404).json({ msg: 'Task not found or not yours' });
    res.json({ msg: 'Deleted' });
  });
});

module.exports = router;
