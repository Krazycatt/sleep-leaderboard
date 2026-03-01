const express = require('express');

module.exports = (db) => {
  const router = express.Router();

  // Get student details
  router.get('/:id', (req, res) => {
    try {
      const student = db.prepare(
        'SELECT id, class_id, name, joined_at FROM students WHERE id = ?'
      ).get(req.params.id);

      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }

      res.json(student);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch student' });
    }
  });

  // Update student name
  router.put('/:id', (req, res) => {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name required' });
    }

    try {
      db.prepare('UPDATE students SET name = ? WHERE id = ?').run(name, req.params.id);
      res.json({ message: 'Student updated successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update student' });
    }
  });

  return router;
};
