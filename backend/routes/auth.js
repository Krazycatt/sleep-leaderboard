const express = require('express');
const { v4: uuidv4 } = require('uuid');

module.exports = (db) => {
  const router = express.Router();

  // Join class with PIN
  router.post('/join', (req, res) => {
    const { pin, studentName } = req.body;

    if (!pin || !studentName) {
      return res.status(400).json({ error: 'PIN and student name required' });
    }

    try {
      // Find class by PIN
      const classRow = db.prepare('SELECT id FROM classes WHERE class_pin = ?').get(pin);

      if (!classRow) {
        return res.status(404).json({ error: 'Invalid PIN' });
      }

      // Add student to class
      const result = db.prepare(
        'INSERT INTO students (class_id, name) VALUES (?, ?)'
      ).run(classRow.id, studentName);

      const sessionId = uuidv4();

      res.json({
        sessionId,
        classId: classRow.id,
        studentId: result.lastInsertRowid,
        message: 'Successfully joined class'
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to join class' });
    }
  });

  // Validate session
  router.get('/validate', (req, res) => {
    const { sessionId, classId, studentId } = req.query;

    if (!sessionId || !classId || !studentId) {
      return res.status(401).json({ valid: false });
    }

    try {
      // Check if student exists in class
      const student = db.prepare(
        'SELECT id, name FROM students WHERE id = ? AND class_id = ?'
      ).get(studentId, classId);

      if (!student) {
        return res.status(401).json({ valid: false });
      }

      res.json({ valid: true, student });
    } catch (error) {
      res.status(500).json({ error: 'Validation failed' });
    }
  });

  return router;
};
