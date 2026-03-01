import React, { useState } from 'react';
import '../styles/JoinClass.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function JoinClass({ onJoinClass, onCreateClass }) {
  const [mode, setMode] = useState('join'); // 'join' or 'create'
  const [pin, setPin] = useState('');
  const [studentName, setStudentName] = useState('');
  const [className, setClassName] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [classPin, setClassPin] = useState('');

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin: pin.trim(),
          studentName: studentName.trim()
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to join class');
      }

      const data = await response.json();
      onJoinClass(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/classes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          className: className.trim(),
          teacherName: teacherName.trim()
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create class');
      }

      const data = await response.json();
      setClassPin(data.pin);
      onCreateClass(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="join-class-container">
      <div className="container">
        <div className="header">
          <h1>Sleep Leaderboard 😴</h1>
          <p>Track your class's sleep habits and compete for the top spot!</p>
        </div>

        <div className="mode-toggle">
          <button
            className={`toggle-btn ${mode === 'join' ? 'active' : ''}`}
            onClick={() => {
              setMode('join');
              setError('');
            }}
          >
            Join Class (Student)
          </button>
          <button
            className={`toggle-btn ${mode === 'create' ? 'active' : ''}`}
            onClick={() => {
              setMode('create');
              setError('');
            }}
          >
            Create Class (Teacher)
          </button>
        </div>

        {mode === 'join' ? (
          <form onSubmit={handleJoinSubmit} className="join-form">
            <div className="form-group">
              <label htmlFor="studentName">Your Name</label>
              <input
                id="studentName"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="pin">Class PIN</label>
              <input
                id="pin"
                type="text"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit PIN"
                maxLength="6"
                required
              />
              <small>Ask your teacher for the class PIN</small>
            </div>

            {error && <div className="error">{error}</div>}

            <button type="submit" className="button" disabled={loading}>
              {loading ? 'Joining...' : 'Join Class'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCreateSubmit} className="create-form">
            <div className="form-group">
              <label htmlFor="className">Class Name</label>
              <input
                id="className"
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="e.g., Period 3 Biology"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="teacherName">Your Name (Optional)</label>
              <input
                id="teacherName"
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            {error && <div className="error">{error}</div>}

            <button type="submit" className="button" disabled={loading}>
              {loading ? 'Creating...' : 'Create Class'}
            </button>

            {classPin && (
              <div className="class-created-message">
                <p className="success">✓ Class created successfully!</p>
                <div className="pin-display">
                  <p>Share this PIN with your students:</p>
                  <div className="pin-box">{classPin}</div>
                  <button
                    type="button"
                    className="button-secondary"
                    onClick={() => {
                      navigator.clipboard.writeText(classPin);
                      alert('PIN copied to clipboard!');
                    }}
                  >
                    Copy PIN
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

export default JoinClass;
