import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Shield } from 'lucide-react';

function ProtectedRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/session', {
        credentials: 'include'
      });
      const data = await response.json();
      setIsAuthenticated(data.authenticated);
      if (data.authenticated) {
        // Store user info for app use
        localStorage.setItem('user', JSON.stringify(data.user));
      }
    } catch (error) {
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #000000 0%, #2a2a2a 50%, #ffffff 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <Shield style={{
            width: '60px',
            height: '60px',
            color: '#007aff',
            animation: 'pulse 1.5s ease-in-out infinite'
          }} />
          <p style={{
            marginTop: '1rem',
            color: 'white',
            fontSize: '1.2rem'
          }}>
            Verifying Access...
          </p>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.6; transform: scale(1.1); }
          }
        `}</style>
      </div>
    );
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated - render children
  return children;
}

export default ProtectedRoute;