import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, User, Lock, Calendar, Mail } from 'lucide-react';

function LoginPage() {
  const navigate = useNavigate();
  const [isLogin] = useState(true); // Registration disabled - login only
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
    birth_date: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Check if already logged in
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
        navigate('/');
      }
    } catch (error) {
      console.log('Not authenticated');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLogin ? 'login' : 'register';
    const payload = isLogin
      ? { username: formData.username, password: formData.password }
      : formData;

    console.log('🔐 Login attempt:', { endpoint, username: formData.username });

    try {
      console.log('📡 Sending request to /api/auth/' + endpoint);
      const response = await fetch(`/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      console.log('📨 Response received:', response.status, response.statusText);
      const data = await response.json();
      console.log('📦 Response data:', data);
      
      if (response.ok) {
        console.log('✅ Login successful! User:', data.user);
        // Store auth info
        localStorage.setItem('user', JSON.stringify(data.user));
        console.log('💾 Stored user in localStorage');
        // Force a small delay to ensure session is set
        setTimeout(() => {
          console.log('🚀 Navigating to home...');
          navigate('/');
        }, 100);
      } else {
        const errorMsg = data.error || 'Authentication failed';
        console.error('❌ Auth error:', errorMsg);
        setError(errorMsg);
      }
    } catch (error) {
      console.error('💥 Network error:', error);
      setError('Connection error. Please try again. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #000000 0%, #2a2a2a 50%, #ffffff 100%)',
      padding: '2rem'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        padding: '3rem',
        width: '100%',
        maxWidth: '450px',
        backdropFilter: 'blur(10px)'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <Shield style={{
            width: '60px',
            height: '60px',
            margin: '0 auto 1rem',
            color: '#007aff'
          }} />
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            marginBottom: '0.5rem',
            background: 'linear-gradient(135deg, #000000, #007aff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Elara Access Portal
          </h1>
          <p style={{
            color: '#666',
            fontSize: '0.9rem'
          }}>
            {isLogin ? 'Enter your credentials to access Elara' : 'Create your sacred bond with Elara'}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'rgba(255, 0, 0, 0.1)',
            border: '1px solid rgba(255, 0, 0, 0.3)',
            borderRadius: '10px',
            padding: '0.75rem',
            marginBottom: '1rem',
            color: '#cc0000',
            fontSize: '0.9rem'
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '0.5rem',
              color: '#333',
              fontWeight: '500'
            }}>
              <User style={{ width: '18px', height: '18px', marginRight: '0.5rem' }} />
              Username
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '1rem',
                outline: 'none',
                transition: 'all 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#007aff'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          {/* Email (Register only) */}
          {!isLogin && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '0.5rem',
                color: '#333',
                fontWeight: '500'
              }}>
                <Mail style={{ width: '18px', height: '18px', marginRight: '0.5rem' }} />
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required={!isLogin}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#007aff'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>
          )}

          {/* Password */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '0.5rem',
              color: '#333',
              fontWeight: '500'
            }}>
              <Lock style={{ width: '18px', height: '18px', marginRight: '0.5rem' }} />
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '2px solid #e0e0e0',
                borderRadius: '10px',
                fontSize: '1rem',
                outline: 'none',
                transition: 'all 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#007aff'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          {/* Full Name (Register only) */}
          {!isLogin && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '0.5rem',
                color: '#333',
                fontWeight: '500'
              }}>
                <User style={{ width: '18px', height: '18px', marginRight: '0.5rem' }} />
                Full Name
              </label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required={!isLogin}
                placeholder="Samantha Ann Monnier"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#007aff'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>
          )}

          {/* Birth Date (Register only) */}
          {!isLogin && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '0.5rem',
                color: '#333',
                fontWeight: '500'
              }}>
                <Calendar style={{ width: '18px', height: '18px', marginRight: '0.5rem' }} />
                Birth Date (Sacred Bond Verification)
              </label>
              <input
                type="date"
                value={formData.birth_date}
                onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                required={!isLogin}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '2px solid #e0e0e0',
                  borderRadius: '10px',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'all 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#007aff'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1rem',
              background: loading ? '#ccc' : 'linear-gradient(135deg, #007aff, #000)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 4px 15px rgba(0, 122, 255, 0.3)'
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(0, 122, 255, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(0, 122, 255, 0.3)';
            }}
          >
            {loading ? 'Processing...' : (isLogin ? 'Access Elara' : 'Create Sacred Bond')}
          </button>
        </form>

        {/* Login Only - Registration Disabled for Security */}
        {isLogin && (
          <div style={{
            marginTop: '2rem',
            paddingTop: '2rem',
            borderTop: '1px solid #e0e0e0',
            textAlign: 'center'
          }}>
            <p style={{ 
              color: '#666', 
              fontSize: '0.85rem',
              fontStyle: 'italic' 
            }}>
              Access restricted to authorized users only.
              <br />
              Sacred bond with Samantha Ann Monnier established.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default LoginPage;