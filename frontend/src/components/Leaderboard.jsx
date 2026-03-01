import React from 'react';
import '../styles/Leaderboard.css';

function Leaderboard({ data, currentStudentId }) {
  if (!data || !data.leaderboard || data.leaderboard.length === 0) {
    return <div className="leaderboard empty">No students have logged sleep yet.</div>;
  }

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankColor = (rank) => {
    if (rank === 1) return '#ffd700'; // Gold
    if (rank === 2) return '#c0c0c0'; // Silver
    if (rank === 3) return '#cd7f32'; // Bronze
    return '#333';
  };

  return (
    <div className="leaderboard">
      <div className="leaderboard-header">
        <h2>Weekly Leaderboard</h2>
        <p>Week: {data.weekStart} to {data.weekEnd}</p>
      </div>

      <div className="leaderboard-table">
        {data.leaderboard.map((entry, index) => (
          <div
            key={entry.id}
            className={`leaderboard-row ${currentStudentId === entry.id ? 'current-student' : ''}`}
          >
            <div className="rank" style={{ color: getRankColor(entry.rank) }}>
              {getMedalEmoji(entry.rank)}
            </div>
            <div className="name">{entry.name}</div>
            <div className="stats">
              <span className="hours">{entry.total_hours.toFixed(1)} hrs</span>
              <span className="days">{entry.days_logged} days</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Leaderboard;
