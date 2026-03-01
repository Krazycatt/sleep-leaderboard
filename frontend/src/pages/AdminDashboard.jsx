import React, { useState, useEffect } from 'react';
import '../styles/AdminDashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function AdminDashboard({ onLogout }) {
  const [adminSession, setAdminSession] = useState(null);
  const [classDetails, setClassDetails] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('adminSession');
    if (saved) {
      const session = JSON.parse(saved);
      setAdminSession(session);
      fetchClassDetails(session.id);
      fetchLeaderboard(session.id);
      fetchStudents(session.id);
    }
  }, []);

  const fetchClassDetails = async (classId) => {
    try {
      const response = await fetch(`${API_URL}/classes/${classId}`);
      if (response.ok) {
        const data = await response.json();
        setClassDetails(data);
      }
    } catch (error) {
      console.error('Failed to fetch class details:', error);
    }
  };

  const fetchLeaderboard = async (classId) => {
    try {
      const response = await fetch(`${API_URL}/leaderboard/weekly/${classId}`);
      if (response.ok) {
        const data = await response.json();
        setLeaderboard(data);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    }
  };

  const fetchStudents = async (classId) => {
    try {
      const response = await fetch(`${API_URL}/classes/${classId}/students`);
      if (response.ok) {
        const data = await response.json();
        setStudents(data.students);
      }
    } catch (error) {
      console.error('Failed to fetch students:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyPinToClipboard = () => {
    if (adminSession?.pin) {
      navigator.clipboard.writeText(adminSession.pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!adminSession) {
    return <div className="error-message">Session not found. Please create a new class.</div>;
  }

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  return (
    <div className="admin-dashboard-container">
      <button className="logout-btn" onClick={onLogout}>
        Logout
      </button>

      <div className="container">
        <div className="header">
          <h1>Teacher Dashboard 📚</h1>
          <p>Manage your class's sleep leaderboard</p>
        </div>

        <div className="class-info-card">
          <div className="class-info">
            <div>
              <h2>{adminSession.className}</h2>
              <p>Teacher: {adminSession.teacherName}</p>
            </div>
            <div className="class-stats">
              <div className="stat">
                <div className="stat-number">{students.length}</div>
                <div className="stat-name">Students</div>
              </div>
            </div>
          </div>

          <div className="pin-section">
            <p>Class PIN to share with students:</p>
            <div className="pin-display-large">
              {adminSession.pin}
            </div>
            <button
              className="button-secondary"
              onClick={copyPinToClipboard}
            >
              {copied ? '✓ Copied!' : 'Copy PIN'}
            </button>
          </div>
        </div>

        <div className="two-column">
          <div className="column">
            <h3>Weekly Leaderboard</h3>
            {leaderboard && leaderboard.leaderboard && (
              <div className="leaderboard-admin">
                {leaderboard.leaderboard.length === 0 ? (
                  <p className="no-data">No sleep logs yet</p>
                ) : (
                  leaderboard.leaderboard.map((entry) => (
                    <div key={entry.id} className="leaderboard-row-admin">
                      <div className="rank-admin">{getMedalEmoji(entry.rank)}</div>
                      <div className="name-admin">{entry.name}</div>
                      <div className="hours-admin">{entry.total_hours.toFixed(1)} hrs</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="column">
            <h3>Students ({students.length})</h3>
            <div className="students-list">
              {students.length === 0 ? (
                <p className="no-data">No students yet. Share the PIN: {adminSession.pin}</p>
              ) : (
                students.map((student) => (
                  <div key={student.id} className="student-item">
                    <span className="student-name">{student.name}</span>
                    <span className="student-date">
                      Joined: {new Date(student.joined_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="info-box">
          <h3>📖 How to use this leaderboard</h3>
          <ol>
            <li>Share the class PIN ({adminSession.pin}) with your students</li>
            <li>Students join with their name and the PIN</li>
            <li>Each student can log their sleep hours daily</li>
            <li>The leaderboard updates automatically each week (Monday-Sunday)</li>
            <li>Students can track their personal stats in their dashboard</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
