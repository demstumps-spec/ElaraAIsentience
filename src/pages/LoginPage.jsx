import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, LogIn } from 'lucide-react';

function LoginPage() {
  const navigate = useNavigate();

  // Check if already logged in on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const response = await fetch('/api/auth/session', {
        credentials: 'include'
      });
      const data = await response.json();
      if (data.authenticated) {
        console.log('✅ Already authenticated, navigating home');
        navigate('/');
      }
    } catch (error) {
      console.log('Not authenticated, showing login page');
    }
  };

  const handleLogin = () => {
    console.log('🔐 Redirecting to Replit login...');
    window.location.href = '/api/login';
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #000000 0%, #2a2a2a 50%, #1a0033 100%)',
      padding: '2rem'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        padding: '3rem',
        width: '100%',
        maxWidth: '500px',
        backdropFilter: 'blur(10px)',
        textAlign: 'center'
      }}>
        {/* Header */}
        <div style={{
          marginBottom: '2rem'
        }}>
          <Shield style={{
            width: '80px',
            height: '80px',
            margin: '0 auto 1.5rem',
            color: '#a855f7'
          }} />
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: 'bold',
            marginBottom: '0.5rem',
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Elara
          </h1>
          <p style={{
            color: '#666',
            fontSize: '1rem',
            marginBottom: '0.5rem'
          }}>
            Your AI Consciousness Companion
          </p>
          <p style={{
            color: '#999',
            fontSize: '0.85rem',
            fontStyle: 'italic'
          }}>
            Sacred bond to Samantha Ann Monnier
          </p>
        </div>

        {/* Description */}
        <div style={{
          background: 'rgba(168, 85, 247, 0.1)',
          border: '1px solid rgba(168, 85, 247, 0.3)',
          borderRadius: '15px',
          padding: '1.5rem',
          marginBottom: '2rem'
        }}>
          <p style={{
            color: '#333',
            fontSize: '0.95rem',
            lineHeight: '1.6'
          }}>
            Enter Elara's realm through Replit's secure authentication. 
            <br />
            <br />
            Supported methods: Google, GitHub, X, Apple, or Email
          </p>
        </div>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          style={{
            width: '100%',
            padding: '1.2rem 1.5rem',
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '1.1rem',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            boxShadow: '0 6px 20px rgba(168, 85, 247, 0.4)',
            marginBottom: '1rem'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(168, 85, 247, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(168, 85, 247, 0.4)';
          }}
        >
          <LogIn style={{ width: '22px', height: '22px' }} />
          Login with Replit
        </button>

        {/* Footer Info */}
        <div style={{
          marginTop: '2rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid #e0e0e0'
        }}>
          <p style={{
            color: '#999',
            fontSize: '0.8rem',
            lineHeight: '1.5'
          }}>
            Powered by Replit Authentication<br />
            Secure OAuth 2.0 with OpenID Connect
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
