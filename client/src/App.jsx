import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import Auth from './Auth';
import Timer from './Timer';
import EntryList from './EntryList';
import { LogOut, Clock } from 'lucide-react';
import { format } from 'date-fns';

function App() {
  const { user, logout, loading } = useAuth();
  const [entries, setEntries] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const fetchEntries = async () => {
    if (user) {
      try {
        const { data } = await axios.get(`${API_URL}/entries`);
        setEntries(data);
      } catch (err) {
        console.error('Error fetching entries:', err);
      }
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [user]);

  if (loading) return null;

  if (!user) return <Auth />;

  return (
    <div className="container" style={{ padding: '4rem 2rem' }}>
      <header className="flex justify-between items-center" style={{ marginBottom: '6rem' }}>
        <div className="flex items-center gap-5">
          <div style={{ 
            backgroundColor: 'var(--accent-color)', 
            padding: '12px', 
            borderRadius: '14px',
            boxShadow: '0 8px 16px -4px rgba(99, 102, 241, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Clock size={28} color="white" />
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>TimeTrack</h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3" style={{ 
            backgroundColor: 'white', 
            padding: '0.6rem 1.2rem', 
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div style={{ width: '8px', height: '8px', backgroundColor: 'var(--success-color)', borderRadius: '50%' }}></div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: '500' }}>{user.email}</span>
          </div>
          <button onClick={logout} className="btn-outline flex items-center gap-3" style={{ padding: '0.6rem 1.2rem', borderRadius: '12px' }}>
            <LogOut size={18} /> <span style={{ fontWeight: '700' }}>Sign Out</span>
          </button>
        </div>
      </header>

      <main>
        <Timer onEntryAdded={fetchEntries} />
        <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
          <button 
            className="btn-outline text-sm flex items-center justify-end gap-2" 
            style={{ padding: '0.4rem 1rem', marginLeft: 'auto' }}
            onClick={async () => {
              const desc = prompt("What did you work on?");
              if (!desc) return;
              
              const nowStr = format(new Date(), "yyyy-MM-dd'T'HH:mm");
              const startTimeStr = prompt("Start Time (YYYY-MM-DDTHH:mm):", nowStr);
              if (!startTimeStr) return;
              
              const endTimeStr = prompt("End Time (YYYY-MM-DDTHH:mm):", nowStr);
              if (!endTimeStr) return;

              const start = new Date(startTimeStr);
              const end = new Date(endTimeStr);
              const duration = Math.max(0, Math.round((end - start) / 1000));
              
              await axios.post(`${API_URL}/entries`, {
                description: desc,
                duration: duration,
                start_date: start.toISOString()
              });
              fetchEntries();
            }}
          >
            <Clock size={16} /> Add Manual Entry
          </button>
        </div>
        <EntryList entries={entries} onDeleted={fetchEntries} onUpdated={fetchEntries} />
      </main>
    </div>
  );
}

export default App;
