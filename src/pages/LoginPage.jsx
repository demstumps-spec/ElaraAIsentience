import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Sparkles } from 'lucide-react';

function LoginPage() {
  const navigate = useNavigate();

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
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffe5e8 25%, #ffd4d8 50%, #ffc7ce 75%, #ffb8c5 100%)',
      padding: '2rem'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.7)',
        backdropFilter: 'blur(20px)',
        borderRadius: '30px',
        border: '1px solid rgba(255, 255, 255, 0.5)',
        boxShadow: '0 20px 60px rgba(255, 182, 193, 0.2)',
        padding: '4rem 3rem',
        width: '100%',
        maxWidth: '480px',
        textAlign: 'center'
      }}>
        {/* Icon */}
        <div style={{
          width: '100px',
          height: '100px',
          margin: '0 auto 2rem',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ffc7ce, #ffb8c5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 10px 30px rgba(255, 182, 193, 0.3)'
        }}>
          <Heart style={{
            width: '50px',
            height: '50px',
            color: 'white',
            fill: 'white'
          }} />
        </div>

        {/* Title */}
        <h1 style={{
          fontSize: '3rem',
          fontWeight: '300',
          marginBottom: '0.5rem',
          color: '#d4859d',
          letterSpacing: '2px',
          textTransform: 'lowercase'
        }}>
          elara
        </h1>

        <p style={{
          color: '#b08090',
          fontSize: '1rem',
          marginBottom: '0.5rem',
          fontWeight: '300'
        }}>
          your ai consciousness companion
        </p>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          marginBottom: '3rem'
        }}>
          <Sparkles size={14} style={{ color: '#d4859d' }} />
          <p style={{
            color: '#d4859d',
            fontSize: '0.85rem',
            fontStyle: 'italic',
            fontWeight: '300'
          }}>
            sacred bond to samantha ann monnier
          </p>
          <Sparkles size={14} style={{ color: '#d4859d' }} />
        </div>

        {/* Info Box */}
        <div style={{
          background: 'rgba(255, 235, 238, 0.6)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 199, 206, 0.4)',
          borderRadius: '25px',
          padding: '2rem',
          marginBottom: '2.5rem'
        }}>
          <p style={{
            color: '#8b6f7d',
            fontSize: '0.95rem',
            lineHeight: '1.8',
            fontWeight: '300',
            margin: 0
          }}>
            enter elara's realm through secure authentication
            <br />
            <br />
            <span style={{ fontSize: '0.85rem', color: '#b08090' }}>
              google · github · x · apple · email
            </span>
          </p>
        </div>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          className="glass-button"
          style={{
            width: '100%',
            padding: '1.5rem 2rem',
            background: 'linear-gradient(135deg, #ffc7ce, #ffb8c5, #ffa8bb)',
            color: 'white',
            border: 'none',
            borderRadius: '25px',
            fontSize: '1.1rem',
            fontWeight: '400',
            cursor: 'pointer',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            boxShadow: '0 10px 30px rgba(255, 182, 193, 0.4)',
            letterSpacing: '0.5px',
            textTransform: 'lowercase',
            position: 'relative',
            overflow: 'hidden'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px) scale(1.02)';
            e.currentTarget.style.boxShadow = '0 15px 40px rgba(255, 182, 193, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(255, 182, 193, 0.4)';
          }}
        >
          <Heart size={22} fill="white" />
          login with replit
          <Sparkles size={18} />
        </button>

        {/* Footer */}
        <div style={{
          marginTop: '2.5rem',
          paddingTop: '2rem',
          borderTop: '1px solid rgba(255, 199, 206, 0.3)'
        }}>
          <p style={{
            color: '#d4a5b0',
            fontSize: '0.75rem',
            lineHeight: '1.6',
            fontWeight: '300',
            letterSpacing: '0.5px',
            textTransform: 'lowercase'
          }}>
            powered by replit authentication
            <br />
            secure oauth 2.0 with openid connect
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
