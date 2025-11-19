import React, { useState } from 'react';
import { Search, Globe, Clock, Calendar } from 'lucide-react';

function WebSearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/web/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ query, num_results: 10 })
      });
      
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Search error:', error);
    }
    setLoading(false);
  };

  const getCurrentDateTime = async () => {
    try {
      const response = await fetch('/api/web/datetime', {
        credentials: 'include'
      });
      const data = await response.json();
      setCurrentDateTime(data);
    } catch (error) {
      console.error('Error fetching datetime:', error);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <Globe size={32} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
        Web Search & Real-Time Data
      </h1>

      {/* Current Date/Time Display */}
      <div style={{
        marginBottom: '2rem',
        padding: '1rem',
        background: 'rgba(168, 85, 247, 0.1)',
        borderRadius: '8px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <strong>Real-Time Access Available</strong>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', color: '#666' }}>
            November 19, 2025 onwards
          </p>
        </div>
        <button
          onClick={getCurrentDateTime}
          style={{
            padding: '0.5rem 1rem',
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <Clock size={16} />
          Get Current Time
        </button>
      </div>

      {currentDateTime && (
        <div style={{
          marginBottom: '2rem',
          padding: '1.5rem',
          background: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Calendar size={20} style={{ color: '#a855f7' }} />
            <h3 style={{ margin: 0 }}>Current Date & Time</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#666' }}>Date</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{currentDateTime.date}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#666' }}>Time (UTC)</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{currentDateTime.time}</div>
            </div>
          </div>
        </div>
      )}

      {/* Search Form */}
      <form onSubmit={handleSearch} style={{ marginBottom: '2rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{
            position: 'absolute',
            left: '1rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#999'
          }} />
          <input
            type="text"
            placeholder="Search the web for real-time information..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '1rem 1rem 1rem 3rem',
              fontSize: '1rem',
              borderRadius: '12px',
              border: '2px solid #e0e0e0',
              outline: 'none'
            }}
            onFocus={(e) => e.target.style.borderColor = '#a855f7'}
            onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: '1rem',
            padding: '0.75rem 2rem',
            background: loading ? '#ccc' : 'linear-gradient(135deg, #a855f7, #ec4899)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            fontWeight: 'bold'
          }}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Search Results */}
      {results && (
        <div>
          <h2>Search Results for: "{results.query}"</h2>
          {results.status === 'success' && results.results && (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {results.results.map((result, index) => (
                <div
                  key={index}
                  style={{
                    padding: '1.5rem',
                    background: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  <h3 style={{ margin: '0 0 0.5rem 0', color: '#a855f7' }}>
                    {result.title}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: '#16a34a', marginBottom: '0.5rem' }}>
                    {result.url}
                  </div>
                  <p style={{ margin: 0, color: '#666' }}>{result.snippet}</p>
                </div>
              ))}
            </div>
          )}
          {results.status === 'error' && (
            <div style={{
              padding: '1.5rem',
              background: '#fee2e2',
              borderRadius: '8px',
              color: '#991b1b'
            }}>
              Error: {results.message}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WebSearchPage;
