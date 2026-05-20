import React, { useState } from 'react';
import { useAuth } from './AuthContext';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, signup } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(email, password);
        setIsLogin(true);
        setError('Signup successful! Please log in.');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred');
    }
  };

  return (
    <div style={{ 
      display: 'grid', 
      placeItems: 'center', 
      minHeight: '100vh', 
      backgroundColor: 'var(--bg-color)',
      padding: '2rem'
    }}>
      <div className="card" style={{ 
        width: '100%', 
        maxWidth: '430px', 
        padding: '3.5rem 3rem',
        boxShadow: 'var(--shadow-lg)',
        border: 'none',
        borderRadius: '24px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ 
            width: '60px', 
            height: '60px', 
            backgroundColor: 'var(--accent-color)', 
            borderRadius: '16px', 
            margin: '0 auto 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: '900',
            fontSize: '1.5rem',
            boxShadow: '0 8px 16px -4px rgba(99, 102, 241, 0.4)'
          }}>TT</div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            {isLogin ? 'Hello Again' : 'Get Started'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            {isLogin ? 'Welcome back to your time tracker' : 'Sign up to start tracking your time'}
          </p>
        </div>

        {error && (
          <div style={{ 
            backgroundColor: 'rgba(239, 68, 68, 0.05)', 
            color: 'var(--danger-color)', 
            padding: '1rem', 
            borderRadius: '10px', 
            marginBottom: '1.5rem', 
            fontSize: '0.875rem',
            textAlign: 'center',
            border: '1px solid rgba(239, 68, 68, 0.1)'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="text-xs text-secondary" style={{ textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          
          <div style={{ marginBottom: '2rem' }}>
            <label className="text-xs text-secondary" style={{ textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'block' }}>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '1.1rem', fontSize: '1rem', borderRadius: '14px' }}>
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
          <button onClick={() => setIsLogin(!isLogin)} className="text-sm" style={{ background: 'none', color: 'var(--accent-color)', fontWeight: '600' }}>
            {isLogin ? "New user? Create an account" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Auth;
