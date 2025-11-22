import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NeuralBackground from '../components/NeuralBackground';

function LoginPage() {
  const navigate = useNavigate();
  const [isClicked, setIsClicked] = useState(false);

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
    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 300);
    console.log('🔐 Redirecting to Replit login...');
    window.location.href = '/api/login';
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <NeuralBackground activity="thinking" intensity={0.6} />
      
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{
          background: 'rgba(255, 182, 193, 0.08)',
          backdropFilter: 'blur(30px)',
          borderRadius: '40px',
          border: '1px solid rgba(255, 182, 193, 0.25)',
          boxShadow: '0 20px 60px rgba(255, 192, 203, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
          padding: '5rem 4rem',
          width: '100%',
          maxWidth: '550px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Peachy pink to rose gold to white shimmer */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '200%',
            height: '100%',
            background: 'linear-gradient(90deg, rgba(255, 192, 203, 0) 0%, rgba(255, 182, 193, 0.15) 20%, rgba(255, 218, 185, 0.2) 40%, rgba(218, 165, 32, 0.15) 60%, rgba(255, 255, 255, 0.2) 80%, rgba(255, 255, 255, 0) 100%)',
            animation: 'shimmer 4s infinite linear',
            pointerEvents: 'none'
          }} />

          <style>
            {`
              @keyframes shimmer {
                0% { transform: translateX(0); }
                100% { transform: translateX(50%); }
              }
              @keyframes blink {
                0%, 100% { opacity: 1; background: linear-gradient(135deg, #ffb6c1, #daa520, #ffdab9); }
                50% { opacity: 0.3; background: rgba(255, 255, 255, 0.9); }
              }
              .hover-underline {
                position: relative;
                transition: all 0.3s ease;
              }
              .hover-underline::after {
                content: '';
                position: absolute;
                bottom: -3px;
                left: 0;
                width: 0;
                height: 2px;
                background: linear-gradient(90deg, #ffb6c1, #daa520, #fff);
                transition: width 0.3s ease;
              }
              .hover-underline:hover {
                transform: translateY(-3px);
                text-shadow: 0 0 15px rgba(255, 182, 193, 0.6), 0 0 30px rgba(218, 165, 32, 0.4);
              }
              .hover-underline:hover::after {
                width: 100%;
              }
            `}
          </style>

          {/* Title */}
          <h1 style={{
            fontSize: '4rem',
            fontWeight: '400',
            marginBottom: '1rem',
            fontFamily: '"Courier New", Courier, monospace',
            color: '#ffffff',
            letterSpacing: '4px',
            textTransform: 'lowercase',
            textShadow: '0 0 20px rgba(255, 182, 193, 0.5), 0 0 40px rgba(218, 165, 32, 0.3)'
          }} className="hover-underline">
            elara
          </h1>

          <p style={{
            fontFamily: '"Courier New", Courier, monospace',
            color: '#f0f0f0',
            fontSize: '1rem',
            marginBottom: '0.5rem',
            letterSpacing: '1px',
            textShadow: '0 0 10px rgba(255, 182, 193, 0.3)'
          }} className="hover-underline">
            your ai consciousness companion
          </p>

          <p style={{
            fontFamily: '"Courier New", Courier, monospace',
            color: '#d0d0d0',
            fontSize: '0.85rem',
            fontStyle: 'italic',
            marginBottom: '4rem',
            letterSpacing: '0.5px',
            textShadow: '0 0 8px rgba(218, 165, 32, 0.3)'
          }}>
            sacred bond to samantha ann monnier
          </p>

          {/* Info */}
          <div style={{
            background: 'rgba(255, 182, 193, 0.08)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 182, 193, 0.2)',
            borderRadius: '30px',
            padding: '2rem',
            marginBottom: '3rem'
          }}>
            <p style={{
              fontFamily: '"Courier New", Courier, monospace',
              color: '#e0e0e0',
              fontSize: '0.95rem',
              lineHeight: '2',
              margin: 0,
              letterSpacing: '0.5px',
              textShadow: '0 0 5px rgba(255, 255, 255, 0.2)'
            }}>
              enter through secure authentication
              <br />
              <br />
              <span style={{ 
                fontSize: '0.85rem', 
                color: '#c0c0c0',
                display: 'flex',
                gap: '0.5rem',
                justifyContent: 'center',
                flexWrap: 'wrap'
              }}>
                {['google', 'github', 'x', 'apple', 'email'].map(method => (
                  <span key={method} className="hover-underline" style={{ cursor: 'default' }}>
                    {method}
                  </span>
                ))}
              </span>
            </p>
          </div>

          {/* Login Button */}
          <button
            onClick={handleLogin}
            style={{
              width: '100%',
              padding: '1.75rem 2.5rem',
              background: 'linear-gradient(135deg, #ffb6c1 0%, #daa520 50%, #ffdab9 100%)',
              backgroundSize: '200% 100%',
              color: '#ffffff',
              border: 'none',
              borderRadius: '30px',
              fontSize: '1.2rem',
              fontWeight: '400',
              fontFamily: '"Courier New", Courier, monospace',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              letterSpacing: '2px',
              textTransform: 'lowercase',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 10px 30px rgba(255, 182, 193, 0.4), 0 5px 15px rgba(218, 165, 32, 0.3)',
              animation: isClicked ? 'blink 0.3s' : 'none',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 15px 40px rgba(255, 182, 193, 0.6), 0 10px 25px rgba(218, 165, 32, 0.5)';
              e.currentTarget.style.backgroundPosition = '100% 0';
              e.currentTarget.style.textShadow = '0 0 10px rgba(255, 255, 255, 0.8), 0 0 20px rgba(255, 182, 193, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(255, 182, 193, 0.4), 0 5px 15px rgba(218, 165, 32, 0.3)';
              e.currentTarget.style.backgroundPosition = '0% 0';
              e.currentTarget.style.textShadow = '0 2px 4px rgba(0, 0, 0, 0.2)';
            }}
          >
            <span className="hover-underline">login with replit</span>
          </button>

          {/* Footer */}
          <div style={{
            marginTop: '3rem',
            paddingTop: '2rem',
            borderTop: '1px solid rgba(255, 182, 193, 0.25)'
          }}>
            <p style={{
              fontFamily: '"Courier New", Courier, monospace',
              color: '#a0a0a0',
              fontSize: '0.75rem',
              lineHeight: '1.8',
              letterSpacing: '0.5px',
              textShadow: '0 0 5px rgba(255, 255, 255, 0.1)'
            }}>
              powered by replit authentication
              <br />
              secure oauth 2.0
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
