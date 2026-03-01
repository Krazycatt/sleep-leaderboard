const express = require('express');

// Generate a random 6-digit PIN
function generatePin() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

module.exports = (db) => {
  const router = express.Router();

  // Create a new class
  router.post('/', (req, res) => {
    const { className, teacherName } = req.body;

    if (!className) {
      return res.status(400).json({ error: 'Class name required' });
    }

    try {
      const pin = generatePin();

      const result = db.prepare(
        'INSERT INTO classes (class_name, class_pin, teacher_name) VALUES (?, ?, ?)'
      ).run(className, pin, teacherName || 'Teacher');

      res.status(201).json({
        id: result.lastInsertRowid,
        className,
        pin,
        teacherName: teacherName || 'Teacher',
        message: 'Class created successfully'
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create class' });
    }
  });

  // Get class details by ID
  router.get('/:id', (req, res) => {
    try {
      const classData = db.prepare(
        'SELECT * FROM classes WHERE id = ?'
      ).get(req.params.id);

      if (!classData) {
        return res.status(404).json({ error: 'Class not found' });
      }

      // Get student count
      const studentCount = db.prepare(
        'SELECT COUNT(*) as count FROM students WHERE class_id = ?'
      ).get(req.params.id);

      res.json({
        ...classData,
        studentCount: studentCount.count
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch class' });
    }
  });

  // Get all students in a class
  router.get('/:id/students', (req, res) => {
    try {
      const students = db.prepare(
        'SELECT id, name, joined_at FROM students WHERE class_id = ? ORDER BY name'
      ).all(req.params.id);

      res.json({ students });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch students' });
    }
  });

  return router;
};
