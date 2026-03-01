const express = require('express');

// Get the start and end dates of the current week (Monday-Sunday)
function getCurrentWeekDates() {
  const today = new Date();
  const dayOfWeek = today.getDay();

  // Convert day of week to Monday = 0, Sunday = 6
  const adjustedDay = (dayOfWeek + 6) % 7;
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - adjustedDay);
  startDate.setHours(0, 0, 0, 0);

  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);
  endDate.setHours(23, 59, 59, 999);

  return {
    start: startDate.toISOString().split('T')[0],
    end: endDate.toISOString().split('T')[0]
  };
}

module.exports = (db) => {
  const router = express.Router();

  // Get weekly leaderboard for a class
  router.get('/weekly/:classId', (req, res) => {
    try {
      const weekDates = getCurrentWeekDates();

      // Get all students in the class with their weekly sleep totals
      const leaderboard = db.prepare(`
        SELECT
          s.id,
          s.name,
          COALESCE(SUM(sl.hours_slept), 0) as total_hours,
          COUNT(sl.id) as days_logged
        FROM students s
        LEFT JOIN sleep_logs sl ON s.id = sl.student_id
          AND sl.log_date >= ?
          AND sl.log_date <= ?
        WHERE s.class_id = ?
        GROUP BY s.id, s.name
        ORDER BY total_hours DESC, s.name ASC
      `).all(weekDates.start, weekDates.end, req.params.classId);

      // Add rank
      const rankedLeaderboard = leaderboard.map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));

      res.json({
        weekStart: weekDates.start,
        weekEnd: weekDates.end,
        leaderboard: rankedLeaderboard
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
  });

  // Get leaderboard for a specific date range
  router.get('/custom/:classId', (req, res) => {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate required' });
    }

    try {
      const leaderboard = db.prepare(`
        SELECT
          s.id,
          s.name,
          COALESCE(SUM(sl.hours_slept), 0) as total_hours,
          COUNT(sl.id) as days_logged
        FROM students s
        LEFT JOIN sleep_logs sl ON s.id = sl.student_id
          AND sl.log_date >= ?
          AND sl.log_date <= ?
        WHERE s.class_id = ?
        GROUP BY s.id, s.name
        ORDER BY total_hours DESC, s.name ASC
      `).all(startDate, endDate, req.params.classId);

      const rankedLeaderboard = leaderboard.map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));

      res.json({
        startDate,
        endDate,
        leaderboard: rankedLeaderboard
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
  });

  // Get student's weekly stats
  router.get('/student-stats/:studentId', (req, res) => {
    try {
      const weekDates = getCurrentWeekDates();

      const stats = db.prepare(`
        SELECT
          COUNT(sl.id) as days_logged,
          COALESCE(SUM(sl.hours_slept), 0) as total_hours,
          COALESCE(AVG(sl.hours_slept), 0) as average_hours,
          COALESCE(MAX(sl.hours_slept), 0) as best_night,
          COALESCE(MIN(CASE WHEN sl.hours_slept > 0 THEN sl.hours_slept END), 0) as worst_night
        FROM sleep_logs sl
        WHERE sl.student_id = ?
          AND sl.log_date >= ?
          AND sl.log_date <= ?
      `).get(req.params.studentId, weekDates.start, weekDates.end);

      res.json({
        weekStart: weekDates.start,
        weekEnd: weekDates.end,
        ...stats
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch student stats' });
    }
  });

  return router;
};
