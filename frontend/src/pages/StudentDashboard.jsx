import React, { useState, useEffect } from 'react';
import Leaderboard from '../components/Leaderboard';
import SleepEntry from '../components/SleepEntry';
import '../styles/StudentDashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function StudentDashboard({ session, onLogout }) {
  const [activeTab, setActiveTab] = useState('leaderboard');
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [studentStats, setStudentStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchLeaderboard();
    fetchStudentStats();
  }, [refreshKey]);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(
        `${API_URL}/leaderboard/weekly/${session.classId}`
      );
      if (response.ok) {
        const data = await response.json();
        setLeaderboardData(data);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    }
  };

  const fetchStudentStats = async () => {
    try {
      const response = await fetch(
        `${API_URL}/leaderboard/student-stats/${session.studentId}`
      );
      if (response.ok) {
        const data = await response.json();
        setStudentStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch student stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSleepLogged = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="student-dashboard-container">
      <button className="logout-btn" onClick={onLogout}>
        Logout
      </button>

      <div className="container">
        <div className="header">
          <h1>Welcome, {session.studentName || 'Student'}! 😴</h1>
          <p>Track your sleep and climb the leaderboard</p>
        </div>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'leaderboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('leaderboard')}
          >
            📊 Leaderboard
          </button>
          <button
            className={`tab ${activeTab === 'log-sleep' ? 'active' : ''}`}
            onClick={() => setActiveTab('log-sleep')}
          >
            🛏️ Log Sleep
          </button>
        </div>

        {activeTab === 'leaderboard' && (
          <div className="tab-content">
            <Leaderboard data={leaderboardData} currentStudentId={session.studentId} />
            {studentStats && (
              <div className="stats-card">
                <h3>Your This Week</h3>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value">{studentStats.total_hours.toFixed(1)}</div>
                    <div className="stat-label">Total Hours</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{studentStats.days_logged}</div>
                    <div className="stat-label">Days Logged</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{studentStats.average_hours.toFixed(1)}</div>
                    <div className="stat-label">Average Hours</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{studentStats.best_night.toFixed(1)}</div>
                    <div className="stat-label">Best Night</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'log-sleep' && (
          <div className="tab-content">
            <SleepEntry studentId={session.studentId} onSleepLogged={handleSleepLogged} />
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;
