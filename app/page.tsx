'use client';

import { useState, useEffect } from 'react';

declare global {
  interface Window {
    ClearFeed: (action: string, config?: any) => void;
  }
}

interface User {
  name: string;
  email: string;
  hash: string;
}

export default function Home() {
  const [email, setEmail] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Initialize chat widget when user state changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      initializeChatWidget();
    }
  }, [user]);

  const initializeChatWidget = () => {
    const clientId = process.env.NEXT_PUBLIC_CLEARFEED_CLIENT_ID;
    
    window.ClearFeed('init', {
      client_id: clientId,
      user: user ? {
        name: user.name,
        email: user.email,
        hash: user.hash
      } : undefined
    });
  };

  const handleSignIn = async () => {
    if (!email) {
      setError('Please enter an email address');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/generate-hash', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate authentication hash');
      }

      const { hash } = await response.json();

      const userData: User = {
        name: email.split('@')[0], // Use part before @ as name
        email: email,
        hash: hash,
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    setUser(null);
    localStorage.removeItem('user');
    // Reinitialize widget without user
    if (typeof window !== 'undefined') {
      initializeChatWidget();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSignIn();
    }
  };

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (err) {
        console.error('Failed to parse saved user:', err);
        localStorage.removeItem('user');
      }
    }
  }, []);

  return (
    <main className="container">
      <div className="card">
        <h1>ClearFeed Chat Demo</h1>
        <p className="subtitle">
          Welcome to the ClearFeed chat widget demo
        </p>

        {user ? (
          <div className="user-section">
            <div className="user-info">
              <div className="user-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="user-name">{user.name}</div>
                <div className="user-email">{user.email}</div>
              </div>
            </div>
            <button onClick={handleSignOut} className="btn btn-secondary">
              Sign Out
            </button>
          </div>
        ) : (
          <div className="auth-section">
            <div className="input-group">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                className="input"
              />
              <button
                onClick={handleSignIn}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </div>
            {error && <div className="error">{error}</div>}
          </div>
        )}
      </div>
    </main>
  );
}
