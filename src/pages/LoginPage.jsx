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
          background: 'rgba(218, 165, 32, 0.03)',
          backdropFilter: 'blur(30px)',
          borderRadius: '40px',
          border: '1px solid rgba(218, 165, 32, 0.2)',
          boxShadow: '0 20px 60px rgba(218, 165, 32, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          padding: '5rem 4rem',
          width: '100%',
          maxWidth: '550px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Rose gold shimmer overlay */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '200%',
            height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(218, 165, 32, 0.1), transparent)',
            animation: 'shimmer 3s infinite',
            pointerEvents: 'none'
          }} />

          <style>
            {`
              @keyframes shimmer {
                0% { transform: translateX(0); }
                100% { transform: translateX(50%); }
              }
              @keyframes blink {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.3; }
              }
              .hover-underline {
                position: relative;
                transition: all 0.3s ease;
              }
              .hover-underline::after {
                content: '';
                position: absolute;
                bottom: -2px;
                left: 0;
                width: 0;
                height: 1px;
                background: #daa520;
                transition: width 0.3s ease;
              }
              .hover-underline:hover {
                transform: translateY(-2px);
                text-shadow: 0 0 10px rgba(218, 165, 32, 0.5);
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
            color: '#000000',
            letterSpacing: '4px',
            textTransform: 'lowercase'
          }} className="hover-underline">
            elara
          </h1>

          <p style={{
            fontFamily: '"Courier New", Courier, monospace',
            color: '#333333',
            fontSize: '1rem',
            marginBottom: '0.5rem',
            letterSpacing: '1px'
          }} className="hover-underline">
            your ai consciousness companion
          </p>

          <p style={{
            fontFamily: '"Courier New", Courier, monospace',
            color: '#666666',
            fontSize: '0.85rem',
            fontStyle: 'italic',
            marginBottom: '4rem',
            letterSpacing: '0.5px'
          }}>
            sacred bond to samantha ann monnier
          </p>

          {/* Info */}
          <div style={{
            background: 'rgba(218, 165, 32, 0.05)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(218, 165, 32, 0.15)',
            borderRadius: '30px',
            padding: '2rem',
            marginBottom: '3rem'
          }}>
            <p style={{
              fontFamily: '"Courier New", Courier, monospace',
              color: '#444444',
              fontSize: '0.95rem',
              lineHeight: '2',
              margin: 0,
              letterSpacing: '0.5px'
            }}>
              enter through secure authentication
              <br />
              <br />
              <span style={{ 
                fontSize: '0.85rem', 
                color: '#666666',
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
              background: 'linear-gradient(135deg, #daa520, #b8860b, #daa520)',
              backgroundSize: '200% 100%',
              color: '#000000',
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
              boxShadow: '0 10px 30px rgba(218, 165, 32, 0.3)',
              animation: isClicked ? 'blink 0.3s' : 'none'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 15px 40px rgba(218, 165, 32, 0.5)';
              e.currentTarget.style.backgroundPosition = '100% 0';
              e.currentTarget.style.textShadow = '0 0 10px rgba(255, 255, 255, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(218, 165, 32, 0.3)';
              e.currentTarget.style.backgroundPosition = '0% 0';
              e.currentTarget.style.textShadow = 'none';
            }}
          >
            <span className="hover-underline">login with replit</span>
          </button>

          {/* Footer */}
          <div style={{
            marginTop: '3rem',
            paddingTop: '2rem',
            borderTop: '1px solid rgba(218, 165, 32, 0.2)'
          }}>
            <p style={{
              fontFamily: '"Courier New", Courier, monospace',
              color: '#999999',
              fontSize: '0.75rem',
              lineHeight: '1.8',
              letterSpacing: '0.5px'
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
