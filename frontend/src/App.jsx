import React, { useState, useEffect } from 'react';
import './App.css';
import JoinClass from './pages/JoinClass';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [view, setView] = useState('join'); // 'join', 'student', 'admin'
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load session from localStorage on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('sleepLeaderboardSession');
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        // Validate session with backend
        validateSession(parsed);
      } catch (error) {
        console.error('Invalid session:', error);
        localStorage.removeItem('sleepLeaderboardSession');
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const validateSession = async (sessionData) => {
    try {
      const response = await fetch(
        `${API_URL}/auth/validate?sessionId=${sessionData.sessionId}&classId=${sessionData.classId}&studentId=${sessionData.studentId}`
      );
      if (response.ok) {
        setSession(sessionData);
        setView('student');
      } else {
        localStorage.removeItem('sleepLeaderboardSession');
      }
    } catch (error) {
      console.error('Session validation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClass = (sessionData) => {
    setSession(sessionData);
    localStorage.setItem('sleepLeaderboardSession', JSON.stringify(sessionData));
    setView('student');
  };

  const handleCreateClass = (classData) => {
    localStorage.setItem('adminSession', JSON.stringify(classData));
    setView('admin');
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem('sleepLeaderboardSession');
    setView('join');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app">
      {view === 'join' && (
        <JoinClass onJoinClass={handleJoinClass} onCreateClass={handleCreateClass} />
      )}
      {view === 'student' && session && (
        <StudentDashboard session={session} onLogout={handleLogout} />
      )}
      {view === 'admin' && (
        <AdminDashboard onLogout={() => {
          localStorage.removeItem('adminSession');
          setView('join');
        }} />
      )}
    </div>
  );
}

export default App;
