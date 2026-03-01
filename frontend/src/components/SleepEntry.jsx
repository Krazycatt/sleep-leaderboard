import React, { useState } from 'react';
import '../styles/SleepEntry.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function SleepEntry({ studentId, onSleepLogged }) {
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('0');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const totalHours = parseFloat(hours) + parseFloat(minutes) / 60;

    if (isNaN(totalHours) || totalHours < 0 || totalHours > 24) {
      setError('Please enter a valid number of hours (0-24)');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/sleep-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          logDate,
          hoursSslept: totalHours
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to log sleep');
      }

      const data = await response.json();
      setSuccess(data.message);
      setHours('');
      setMinutes('0');

      // Reset to today's date
      setLogDate(new Date().toISOString().split('T')[0]);

      // Call the parent callback to refresh leaderboard
      onSleepLogged();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="sleep-entry">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="logDate">Date</label>
          <input
            id="logDate"
            type="date"
            value={logDate}
            onChange={(e) => setLogDate(e.target.value)}
            max={today}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="hours">Hours Slept</label>
          <div className="time-input">
            <div className="time-group">
              <input
                id="hours"
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="0"
                required
              />
              <span className="unit">hours</span>
            </div>
            <span className="separator">and</span>
            <div className="time-group">
              <input
                id="minutes"
                type="number"
                min="0"
                max="59"
                step="15"
                value={minutes}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || (parseInt(val) >= 0 && parseInt(val) < 60)) {
                    setMinutes(val);
                  }
                }}
                placeholder="0"
              />
              <span className="unit">minutes</span>
            </div>
          </div>
        </div>

        <div className="time-display">
          Total: {(parseFloat(hours || 0) + parseFloat(minutes || 0) / 60).toFixed(1)} hours
        </div>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">✓ {success}</div>}

        <button type="submit" className="button" disabled={loading}>
          {loading ? 'Logging...' : 'Log Sleep'}
        </button>
      </form>

      <div className="sleep-tips">
        <h3>💡 Sleep Tips</h3>
        <ul>
          <li>Aim for 7-9 hours of sleep each night</li>
          <li>Keep a consistent sleep schedule</li>
          <li>Avoid screens 1 hour before bed</li>
          <li>Make your bedroom cool, dark, and quiet</li>
        </ul>
      </div>
    </div>
  );
}

export default SleepEntry;
