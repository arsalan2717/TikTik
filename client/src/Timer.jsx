import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Play, Square } from 'lucide-react';

function Timer({ onEntryAdded }) {
  const [isActive, setIsActive] = useState(false);
  const [description, setDescription] = useState('');
  const [time, setTime] = useState(0);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTime(Math.round((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isActive]);

  const handleStart = () => {
    startTimeRef.current = Date.now();
    setIsActive(true);
  };

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const handleStop = async () => {
    setIsActive(false);
    const entry = {
      description: description || '(no description)',
      duration: time,
      start_date: new Date(startTimeRef.current).toISOString(),
    };
    try {
      await axios.post(`${API_URL}/entries`, entry);
      onEntryAdded();
      setDescription('');
      setTime(0);
    } catch (err) {
      console.error('Error saving entry:', err);
    }
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="card" style={{ marginBottom: '4rem', padding: '2rem 3rem', shadow: 'var(--shadow-lg)' }}>
      <div className="flex items-center gap-8">
        <div style={{ flex: 1 }}>
          <input 
            placeholder="Focus on..." 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ 
              marginBottom: 0, 
              border: 'none', 
              background: 'transparent', 
              fontSize: '1.25rem', 
              fontWeight: '500',
              padding: 0,
              boxShadow: 'none'
            }}
          />
        </div>
        
        <div className="flex items-center gap-8">
          <div style={{ 
            fontSize: '1.8rem', 
            fontWeight: '800', 
            minWidth: '150px', 
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
            color: 'var(--text-primary)',
            letterSpacing: '-0.02em'
          }}>
            {formatTime(time)}
          </div>
          
          {!isActive ? (
            <button className="btn-primary flex items-center gap-3" onClick={handleStart} style={{ padding: '0.9rem 2rem' }}>
              <Play size={20} fill="currentColor" /> <span>Start Tracking</span>
            </button>
          ) : (
            <button className="btn-primary flex items-center gap-3" style={{ backgroundColor: 'var(--danger-color)', padding: '0.9rem 2rem', boxShadow: '0 4px 14px 0 rgba(239, 68, 68, 0.3)' }} onClick={handleStop}>
              <Square size={20} fill="currentColor" /> <span>Stop Timer</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Timer;
