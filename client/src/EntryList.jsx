import React from 'react';
import axios from 'axios';
import { Trash2, Calendar, Pencil, Clock } from 'lucide-react';
import { format, startOfWeek, endOfWeek, isWithinInterval, addSeconds, parseISO } from 'date-fns';

function EntryList({ entries, onDeleted, onUpdated }) {
  const [editingId, setEditingId] = React.useState(null);
  const [editData, setEditData] = React.useState({});

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/entries/${id}`);
      onDeleted();
    } catch (err) {
      console.error('Error deleting entry:', err);
    }
  };

  const handleEditStart = (entry) => {
    setEditingId(entry.id);
    const start = new Date(entry.start_date);
    const end = addSeconds(start, entry.duration);
    setEditData({
      description: entry.description,
      startTime: format(start, "yyyy-MM-dd'T'HH:mm"),
      endTime: format(end, "yyyy-MM-dd'T'HH:mm")
    });
  };

  const handleEditSave = async (id) => {
    const start = new Date(editData.startTime);
    const end = new Date(editData.endTime);
    const duration = Math.max(0, Math.round((end - start) / 1000));
    
    try {
      await axios.put(`${API_URL}/entries/${id}`, {
        description: editData.description,
        start_date: start.toISOString(),
        duration: duration
      });
      setEditingId(null);
      onUpdated();
    } catch (err) {
      console.error('Error updating entry:', err);
    }
  };

  const formatDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
  };

  const formatShortDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  // Group by Week then by Day
  const weekGroups = entries.reduce((acc, entry) => {
    const date = parseISO(entry.start_date);
    const weekStartStr = format(startOfWeek(date), 'MMM dd');
    const weekEndStr = format(endOfWeek(date), 'MMM dd, yyyy');
    const weekLabel = `${weekStartStr} - ${weekEndStr}`;

    if (!acc[weekLabel]) {
      acc[weekLabel] = {
        totalDuration: 0,
        days: {}
      };
    }
    acc[weekLabel].totalDuration += entry.duration;

    const dayLabel = format(date, 'MMM dd, yyyy');
    if (!acc[weekLabel].days[dayLabel]) {
      acc[weekLabel].days[dayLabel] = {
        items: [],
        totalDuration: 0,
        dayStart: date,
        dayEnd: addSeconds(date, entry.duration)
      };
    }
    const entryStart = date;
    const entryEnd = addSeconds(entryStart, entry.duration);
    
    acc[weekLabel].days[dayLabel].items.push(entry);
    acc[weekLabel].days[dayLabel].totalDuration += entry.duration;
    
    if (entryStart < acc[weekLabel].days[dayLabel].dayStart) acc[weekLabel].days[dayLabel].dayStart = entryStart;
    if (entryEnd > acc[weekLabel].days[dayLabel].dayEnd) acc[weekLabel].days[dayLabel].dayEnd = entryEnd;

    return acc;
  }, {});

  return (
    <div className="entry-list" style={{ paddingBottom: '6rem', paddingTop: '2rem' }}>
      {Object.entries(weekGroups).map(([week, weekData]) => (
        <div key={week} className="week-section" style={{ marginBottom: '10rem' }}>
          <div className="card week-header-card" style={{ 
            border: 'none', 
            backgroundColor: 'var(--panel-color)', 
            marginBottom: '5rem', 
            padding: '2.5rem 3.5rem',
            boxShadow: 'var(--shadow-md)',
            borderRadius: '24px'
          }}>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-8">
                <div style={{ 
                  width: '56px', 
                  height: '56px', 
                  backgroundColor: 'rgba(99, 102, 241, 0.08)', 
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-color)'
                }}>
                  <Calendar size={28} />
                </div>
                <div>
                  <div className="text-xs text-secondary uppercase tracking-[0.2em] font-bold opacity-70 mb-1">Time Period</div>
                  <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{week}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="text-xs text-secondary uppercase tracking-[0.2em] font-bold opacity-70 mb-1">Weekly Total</div>
                <div style={{ fontSize: '2.5rem', fontVariantNumeric: 'tabular-nums', fontWeight: 900, color: 'var(--accent-color)', letterSpacing: '-0.03em' }}>{formatDuration(weekData.totalDuration)}</div>
              </div>
            </div>
          </div>

          {Object.entries(weekData.days).map(([day, dayData]) => (
            <div key={day} className="day-section" style={{ marginBottom: '8rem' }}>
              <div className="flex justify-between items-end mb-12 px-2">
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '900', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '0.75rem' }}>{day}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '500' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#f1f5f9', padding: '0.3rem 0.7rem', borderRadius: '20px' }}>
                      <Clock size={14} /> <span>{format(dayData.dayStart, 'hh:mm a')} — {format(dayData.dayEnd, 'hh:mm a')}</span>
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="text-xs text-secondary uppercase tracking-widest font-bold opacity-60 mb-1">Daily Aggregate</div>
                  <div style={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--text-primary)' }}>{formatShortDuration(dayData.totalDuration)}</div>
                </div>
              </div>

              <div className="flex flex-col gap-6" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
                {dayData.items.map((entry) => {
                  const start = new Date(entry.start_date);
                  const end = addSeconds(start, entry.duration);
                  const isEditing = editingId === entry.id;

                  return (
                    <div key={entry.id} style={{ paddingBottom: '0.04rem' }}>
                      <div className="entry-card" style={{ padding: '1.25rem 2rem', backgroundColor: 'var(--panel-color)', width: '100%', border: '1px solid var(--border-color)', borderRadius: '16px' }}>
                      {isEditing ? (
                        <div className="flex flex-col gap-3">
                          <input 
                            className="text-sm"
                            value={editData.description}
                            onChange={(e) => setEditData({...editData, description: e.target.value})}
                            style={{ background: 'var(--bg-color)', border: '1px solid var(--border-color)', marginBottom: 0 }}
                          />
                          <div className="flex gap-4">
                            <div style={{ flex: 1 }}>
                              <label className="text-xs text-secondary uppercase tracking-wider">Start</label>
                              <input 
                                type="datetime-local" 
                                value={editData.startTime}
                                onChange={(e) => setEditData({...editData, startTime: e.target.value})}
                                style={{ padding: '0.4rem', fontSize: '0.85rem' }}
                              />
                            </div>
                            <div style={{ flex: 1 }}>
                              <label className="text-xs text-secondary uppercase tracking-wider">End</label>
                              <input 
                                type="datetime-local" 
                                value={editData.endTime}
                                onChange={(e) => setEditData({...editData, endTime: e.target.value})}
                                style={{ padding: '0.4rem', fontSize: '0.85rem' }}
                              />
                            </div>
                          </div>
                          <div className="flex justify-end gap-2">
                            <button onClick={() => setEditingId(null)} className="btn-outline text-sm" style={{ padding: '0.3rem 0.75rem' }}>Cancel</button>
                            <button onClick={() => handleEditSave(entry.id)} className="btn-primary text-sm" style={{ padding: '0.3rem 1rem' }}>Save Changes</button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{entry.description}</div>
                            <div className="text-xs text-secondary flex items-center gap-2">
                              <Clock size={12} />
                              {format(start, 'hh:mm a')} — {format(end, 'hh:mm a')}
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div style={{ fontWeight: 700, minWidth: '80px', textAlign: 'right' }}>{formatDuration(entry.duration)}</div>
                            <div className="flex items-center border-l pl-4" style={{ borderColor: 'var(--border-color)' }}>
                              <button 
                                onClick={() => handleEditStart(entry)} 
                                className="icon-btn"
                                title="Edit"
                              >
                                <Pencil size={15} />
                              </button>
                              <button 
                                onClick={() => handleDelete(entry.id)} 
                                className="icon-btn delete"
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          ))}
        </div>
      ))}
      
      {entries.length === 0 && (
        <div className="text-secondary" style={{ textAlign: 'center', marginTop: '6rem', opacity: 0.5 }}>
          <Clock size={48} style={{ marginBottom: '1rem', display: 'block', margin: '0 auto' }} />
          No entries yet. Start tracking your time!
        </div>
      )}
    </div>
  );
}

export default EntryList;
