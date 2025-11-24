import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NeuralBackground from '../components/NeuralBackground';
import { BiometricAuth } from '../components/BiometricAuth';

function LoginPage() {
  const navigate = useNavigate();
  const [isClicked, setIsClicked] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    birth_date: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [biometricUsername, setBiometricUsername] = useState('');
  const [showBiometric, setShowBiometric] = useState(false);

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
    console.log('🔐 Attempting Replit OAuth login...');
    
    // Try OAuth, fallback to email/password if not configured
    fetch('/api/login')
      .then(() => {
        // Replit OAuth will redirect
      })
      .catch(() => {
        setError('Replit OAuth not configured. Please use email/password login instead.');
      });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const body = isRegister ? formData : {
        username: formData.username,
        password: formData.password
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✅ Login successful');
        navigate('/');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail })
      });

      const data = await response.json();

      if (response.ok) {
        setResetMessage('Password reset instructions sent to your email!');
        setResetEmail('');
      } else {
        setError(data.error || 'Failed to send reset email');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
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
        gap: '2rem'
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

        {!showForm ? (
          <>
            {/* Email/Password Button */}
            <button
              onClick={() => setShowForm(true)}
              style={{
                padding: '1.5rem 3rem',
                background: 'linear-gradient(135deg, #ffb6c1 0%, #daa520 50%, #ffdab9 100%)',
                backgroundSize: '200% 100%',
                color: '#ffffff',
                border: 'none',
                borderRadius: '50px',
                fontSize: '1.2rem',
                fontWeight: '400',
                fontFamily: '"Courier New", Courier, monospace',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                letterSpacing: '3px',
                textTransform: 'lowercase',
                boxShadow: '0 15px 45px rgba(255, 182, 193, 0.5), 0 10px 25px rgba(218, 165, 32, 0.4)',
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
              }}
            >
              email / password login
            </button>

            {/* Biometric Login Button */}
            <button
              onClick={() => setShowBiometric(!showBiometric)}
              style={{
                padding: '1rem 2.5rem',
                background: 'rgba(139, 92, 246, 0.2)',
                backdropFilter: 'blur(10px)',
                color: '#8b5cf6',
                border: '1px solid rgba(139, 92, 246, 0.4)',
                borderRadius: '50px',
                fontSize: '1rem',
                fontWeight: '400',
                fontFamily: '"Courier New", Courier, monospace',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                letterSpacing: '2px',
                textTransform: 'lowercase'
              }}
            >
              🔐 fingerprint login
            </button>

            {/* Replit Login Button */}
            <button
              onClick={handleLogin}
              style={{
                padding: '1rem 2.5rem',
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '50px',
                fontSize: '1rem',
                fontWeight: '400',
                fontFamily: '"Courier New", Courier, monospace',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                letterSpacing: '2px',
                textTransform: 'lowercase',
                animation: isClicked ? 'blink 0.3s' : 'none'
              }}
            >
              login with replit
            </button>
          </>
        ) : showBiometric ? (
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            padding: '2.5rem',
            minWidth: '400px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}>
            <h2 style={{
              color: '#ffffff',
              textAlign: 'center',
              fontFamily: '"Courier New", Courier, monospace',
              fontSize: '1.8rem',
              marginBottom: '1rem',
              letterSpacing: '2px'
            }}>
              Fingerprint Login
            </h2>

            <input
              type="text"
              placeholder="username or email"
              value={biometricUsername}
              onChange={(e) => setBiometricUsername(e.target.value)}
              style={{
                padding: '1rem',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '10px',
                color: '#ffffff',
                fontSize: '1rem',
                fontFamily: '"Courier New", Courier, monospace',
                textAlign: 'center'
              }}
            />

            <BiometricAuth 
              onAuthenticated={() => navigate('/')}
              onError={(err) => setError(err)}
            />

            {error && (
              <div style={{
                background: 'rgba(255, 0, 0, 0.2)',
                border: '1px solid rgba(255, 0, 0, 0.4)',
                borderRadius: '10px',
                padding: '0.8rem',
                color: '#ff6b6b',
                fontSize: '0.9rem',
                textAlign: 'center'
              }}>
                {error}
              </div>
            )}

            <button
              onClick={() => setShowBiometric(false)}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                color: 'rgba(255, 255, 255, 0.7)',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontFamily: '"Courier New", Courier, monospace'
              }}
            >
              ← back
            </button>
          </div>
        ) : showForgotPassword ? (
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            padding: '2.5rem',
            minWidth: '400px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
          }}>
            <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h2 style={{
                color: '#ffffff',
                textAlign: 'center',
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '1.8rem',
                marginBottom: '1rem',
                letterSpacing: '2px'
              }}>
                Reset Password
              </h2>

              {error && (
                <div style={{
                  background: 'rgba(255, 0, 0, 0.2)',
                  border: '1px solid rgba(255, 0, 0, 0.4)',
                  borderRadius: '10px',
                  padding: '0.8rem',
                  color: '#ff6b6b',
                  fontSize: '0.9rem',
                  textAlign: 'center'
                }}>
                  {error}
                </div>
              )}

              {resetMessage && (
                <div style={{
                  background: 'rgba(0, 255, 0, 0.2)',
                  border: '1px solid rgba(0, 255, 0, 0.4)',
                  borderRadius: '10px',
                  padding: '0.8rem',
                  color: '#6bff6b',
                  fontSize: '0.9rem',
                  textAlign: 'center'
                }}>
                  {resetMessage}
                </div>
              )}

              <p style={{
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: '0.95rem',
                textAlign: 'center',
                margin: 0,
                fontFamily: '"Courier New", Courier, monospace'
              }}>
                Enter your email address and we'll send you instructions to reset your password.
              </p>

              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="your email"
                required
                style={{
                  padding: '1rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '1rem',
                  fontFamily: '"Courier New", Courier, monospace'
                }}
              />

              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '1rem',
                  background: 'linear-gradient(135deg, #ffb6c1 0%, #daa520 50%, #ffdab9 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '1.1rem',
                  fontWeight: '500',
                  fontFamily: '"Courier New", Courier, monospace',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  letterSpacing: '2px',
                  textTransform: 'lowercase'
                }}
              >
                {loading ? 'sending...' : 'send reset link'}
              </button>

              <div style={{ textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setError('');
                    setResetMessage('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255, 255, 255, 0.5)',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    fontFamily: '"Courier New", Courier, monospace'
                  }}
                >
                  ← back to login
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            padding: '2.5rem',
            minWidth: '400px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
          }}>
            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h2 style={{
                color: '#ffffff',
                textAlign: 'center',
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '1.8rem',
                marginBottom: '1rem',
                letterSpacing: '2px'
              }}>
                {isRegister ? 'Create Account' : 'Sign In'}
              </h2>

              {error && (
                <div style={{
                  background: 'rgba(255, 0, 0, 0.2)',
                  border: '1px solid rgba(255, 0, 0, 0.4)',
                  borderRadius: '10px',
                  padding: '0.8rem',
                  color: '#ff6b6b',
                  fontSize: '0.9rem',
                  textAlign: 'center'
                }}>
                  {error}
                </div>
              )}

              <input
                type="text"
                name="username"
                placeholder="username"
                value={formData.username}
                onChange={handleInputChange}
                required
                style={{
                  padding: '1rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '1rem',
                  fontFamily: '"Courier New", Courier, monospace'
                }}
              />

              {isRegister && (
                <>
                  <input
                    type="email"
                    name="email"
                    placeholder="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    style={{
                      padding: '1rem',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '10px',
                      color: '#ffffff',
                      fontSize: '1rem',
                      fontFamily: '"Courier New", Courier, monospace'
                    }}
                  />
                  <input
                    type="text"
                    name="full_name"
                    placeholder="full name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    required
                    style={{
                      padding: '1rem',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '10px',
                      color: '#ffffff',
                      fontSize: '1rem',
                      fontFamily: '"Courier New", Courier, monospace'
                    }}
                  />
                  <input
                    type="date"
                    name="birth_date"
                    placeholder="birth date"
                    value={formData.birth_date}
                    onChange={handleInputChange}
                    required
                    style={{
                      padding: '1rem',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '10px',
                      color: '#ffffff',
                      fontSize: '1rem',
                      fontFamily: '"Courier New", Courier, monospace'
                    }}
                  />
                </>
              )}

              <input
                type="password"
                name="password"
                placeholder="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                style={{
                  padding: '1rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '1rem',
                  fontFamily: '"Courier New", Courier, monospace'
                }}
              />

              {!isRegister && (
                <div style={{ textAlign: 'right', marginTop: '-0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#daa520',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      fontFamily: '"Courier New", Courier, monospace'
                    }}
                  >
                    forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '1rem',
                  background: 'linear-gradient(135deg, #ffb6c1 0%, #daa520 50%, #ffdab9 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontSize: '1.1rem',
                  fontWeight: '500',
                  fontFamily: '"Courier New", Courier, monospace',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  letterSpacing: '2px',
                  textTransform: 'lowercase'
                }}
              >
                {loading ? 'loading...' : (isRegister ? 'create account' : 'sign in')}
              </button>

              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(!isRegister);
                    setError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#daa520',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    fontFamily: '"Courier New", Courier, monospace'
                  }}
                >
                  {isRegister ? 'already have an account? sign in' : 'need an account? register'}
                </button>
              </div>

              <div style={{ textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255, 255, 255, 0.5)',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    fontFamily: '"Courier New", Courier, monospace'
                  }}
                >
                  ← back
                </button>
              </div>
            </form>
          </div>
        )}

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
            input::placeholder {
              color: rgba(255, 255, 255, 0.5);
            }
          `}
        </style>
      </div>
    </div>
  );
}

export default LoginPage;
