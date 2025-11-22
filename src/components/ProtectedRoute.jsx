import React from 'react';
import { Navigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth();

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
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated - render children
  return children;
}

export default ProtectedRoute;
