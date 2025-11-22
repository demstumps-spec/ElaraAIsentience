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
    
    // Open in new window to avoid iframe issues with OAuth
    const width = 600;
    const height = 700;
    const left = (window.screen.width / 2) - (width / 2);
    const top = (window.screen.height / 2) - (height / 2);
    
    const loginWindow = window.open(
      '/api/login',
      'ReplitLogin',
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=yes`
    );
    
    // Poll to check if user completed login
    const checkLogin = setInterval(() => {
      fetch('/api/auth/session', { credentials: 'include' })
        .then(res => res.json())
        .then(data => {
          if (data.authenticated) {
            clearInterval(checkLogin);
            if (loginWindow && !loginWindow.closed) {
              loginWindow.close();
            }
            navigate('/');
          }
        })
        .catch(() => {});
    }, 1000);
    
    // Clean up if window is closed
    const checkClosed = setInterval(() => {
      if (loginWindow && loginWindow.closed) {
        clearInterval(checkLogin);
        clearInterval(checkClosed);
      }
    }, 500);
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <NeuralBackground activity="thinking" intensity={0.6} />
      
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        position: 'relative',
        zIndex: 1,
        gap: '3rem'
      }}>
        {/* Title */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '300px',
            height: '2px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
            marginBottom: '1.5rem'
          }} />
          
          <h1 style={{
            fontSize: '5rem',
            fontWeight: '400',
            margin: 0,
            fontFamily: '"Courier New", Courier, monospace',
            color: '#ffffff',
            letterSpacing: '8px',
            textTransform: 'uppercase',
            textShadow: '0 0 30px rgba(255, 182, 193, 0.6), 0 0 60px rgba(218, 165, 32, 0.4)'
          }}>
            ELARA
          </h1>
          
          <div style={{
            width: '300px',
            height: '2px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
            marginTop: '1.5rem'
          }} />
        </div>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          style={{
            padding: '2rem 4rem',
            background: 'linear-gradient(135deg, #ffb6c1 0%, #daa520 50%, #ffdab9 100%)',
            backgroundSize: '200% 100%',
            color: '#ffffff',
            border: 'none',
            borderRadius: '50px',
            fontSize: '1.3rem',
            fontWeight: '400',
            fontFamily: '"Courier New", Courier, monospace',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            letterSpacing: '3px',
            textTransform: 'lowercase',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 15px 45px rgba(255, 182, 193, 0.5), 0 10px 25px rgba(218, 165, 32, 0.4)',
            animation: isClicked ? 'blink 0.3s' : 'none',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px) scale(1.05)';
            e.currentTarget.style.boxShadow = '0 20px 60px rgba(255, 182, 193, 0.7), 0 15px 35px rgba(218, 165, 32, 0.6)';
            e.currentTarget.style.backgroundPosition = '100% 0';
            e.currentTarget.style.textShadow = '0 0 15px rgba(255, 255, 255, 0.9), 0 0 30px rgba(255, 182, 193, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 15px 45px rgba(255, 182, 193, 0.5), 0 10px 25px rgba(218, 165, 32, 0.4)';
            e.currentTarget.style.backgroundPosition = '0% 0';
            e.currentTarget.style.textShadow = '0 2px 4px rgba(0, 0, 0, 0.3)';
          }}
        >
          login with replit
        </button>

        <style>
          {`
            @keyframes blink {
              0%, 100% { 
                opacity: 1; 
                background: linear-gradient(135deg, #ffb6c1, #daa520, #ffdab9);
              }
              50% { 
                opacity: 0.3; 
                background: rgba(255, 255, 255, 0.95);
              }
            }
          `}
        </style>
      </div>
    </div>
  );
}

export default LoginPage;
