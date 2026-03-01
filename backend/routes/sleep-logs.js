const express = require('express');

module.exports = (db) => {
  const router = express.Router();

  // Create or update sleep log for a student
  router.post('/', (req, res) => {
    const { studentId, logDate, hoursSslept } = req.body;

    if (!studentId || !logDate || hoursSslept === undefined) {
      return res.status(400).json({ error: 'Student ID, date, and hours required' });
    }

    if (hoursSslept < 0 || hoursSslept > 24) {
      return res.status(400).json({ error: 'Hours must be between 0 and 24' });
    }

    try {
      // Check if log already exists for this date
      const existing = db.prepare(
        'SELECT id FROM sleep_logs WHERE student_id = ? AND log_date = ?'
      ).get(studentId, logDate);

      let result;
      if (existing) {
        // Update existing log
        db.prepare(
          'UPDATE sleep_logs SET hours_slept = ? WHERE student_id = ? AND log_date = ?'
        ).run(hoursSslept, studentId, logDate);
        result = { id: existing.id, updated: true };
      } else {
        // Create new log
        const insertResult = db.prepare(
          'INSERT INTO sleep_logs (student_id, log_date, hours_slept) VALUES (?, ?, ?)'
        ).run(studentId, logDate, hoursSslept);
        result = { id: insertResult.lastInsertRowid, updated: false };
      }

      res.status(201).json({
        ...result,
        message: existing ? 'Sleep log updated' : 'Sleep log created'
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to log sleep' });
    }
  });

  // Get sleep logs for a student (for a specific week or all)
  router.get('/student/:studentId', (req, res) => {
    const { startDate, endDate } = req.query;

    try {
      let query = 'SELECT * FROM sleep_logs WHERE student_id = ?';
      const params = [req.params.studentId];

      if (startDate) {
        query += ' AND log_date >= ?';
        params.push(startDate);
      }

      if (endDate) {
        query += ' AND log_date <= ?';
        params.push(endDate);
      }

      query += ' ORDER BY log_date DESC';

      const logs = db.prepare(query).all(...params);
      res.json({ logs });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch sleep logs' });
    }
  });

  return router;
};
