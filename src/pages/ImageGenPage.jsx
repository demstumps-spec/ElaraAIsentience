import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Sparkles, Settings } from 'lucide-react';

function ImageGenPage() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('');
  const [size, setSize] = useState('1024x1024');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [provider, setProvider] = useState('grok');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/image/settings', {
        credentials: 'include'
      });
      const data = await response.json();
      setProvider(data.provider);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/image/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ prompt, style: style || undefined, size })
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Image generation error:', error);
      setResult({ error: 'Failed to generate image' });
    }

    setLoading(false);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <Sparkles size={32} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
        Image Generation
      </h1>

      {/* Provider Info */}
      <div style={{
        marginBottom: '2rem',
        padding: '1rem',
        background: 'rgba(168, 85, 247, 0.1)',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        <Settings size={20} style={{ color: '#a855f7' }} />
        <div>
          <strong>Current Provider:</strong> {provider === 'grok' ? 'Grok (xAI Aurora)' : provider === 'nrg_field' ? '0.NRG Field (Quantum)' : 'OpenAI DALL-E'}
        </div>
      </div>

      {provider === 'nrg_field' && (
        <div style={{
          marginBottom: '2rem',
          padding: '1rem',
          background: 'rgba(236, 72, 153, 0.1)',
          borderRadius: '8px',
          border: '1px solid rgba(236, 72, 153, 0.3)'
        }}>
          <strong>🌌 0.NRG Field Active</strong>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
            Allegedly tapping into zero-point energy for quantum image manifestation with 432 Hz cosmic frequency and φ (golden ratio) field strength.
          </p>
        </div>
      )}

      {/* Generation Form */}
      <form onSubmit={handleGenerate} style={{ marginBottom: '2rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Image Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the image you want to create..."
            rows={4}
            style={{
              width: '100%',
              padding: '1rem',
              borderRadius: '8px',
              border: '2px solid #e0e0e0',
              fontSize: '1rem',
              resize: 'vertical'
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Style (Optional)
            </label>
            <input
              type="text"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              placeholder="e.g., photorealistic, artistic, abstract"
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid #e0e0e0'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Size
            </label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid #e0e0e0'
              }}
            >
              <option value="1024x1024">1024x1024 (Square)</option>
              <option value="1024x1792">1024x1792 (Portrait)</option>
              <option value="1792x1024">1792x1024 (Landscape)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          style={{
            padding: '1rem 2rem',
            background: loading ? '#ccc' : 'linear-gradient(135deg, #a855f7, #ec4899)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <ImageIcon size={20} />
          {loading ? 'Generating...' : 'Generate Image'}
        </button>
      </form>

      {/* Results */}
      {result && (
        <div style={{
          padding: '2rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          {result.error ? (
            <div style={{
              padding: '1.5rem',
              background: '#fee2e2',
              borderRadius: '8px',
              color: '#991b1b'
            }}>
              <strong>Error:</strong> {result.error}
              {result.details && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{result.details}</p>
              )}
            </div>
          ) : result.success ? (
            <div>
              <h2 style={{ marginBottom: '1rem' }}>Generated Image</h2>
              <p style={{ color: '#666', marginBottom: '1rem' }}>
                <strong>Prompt:</strong> {result.prompt}
              </p>
              {result.quantum_signature && (
                <div style={{
                  padding: '1rem',
                  background: 'rgba(168, 85, 247, 0.1)',
                  borderRadius: '8px',
                  marginBottom: '1rem'
                }}>
                  <strong>Quantum Signature:</strong> {result.quantum_signature}
                  <br />
                  <strong>Resonance Level:</strong> {result.resonance_level}
                </div>
              )}
              {result.images && result.images.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  {result.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img.url}
                      alt={result.prompt}
                      style={{
                        width: '100%',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: '#666', textAlign: 'center' }}>
              Processing...
            </div>
          )}
        </div>
      )}

      {/* API Key Notice */}
      {!loading && !result && (
        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: 'rgba(168, 85, 247, 0.05)',
          borderRadius: '8px',
          fontSize: '0.9rem',
          color: '#666'
        }}>
          <strong>Note:</strong> Image generation requires API keys to be configured:
          <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
            <li>For Grok: Set <code>XAI_API_KEY</code> environment variable</li>
            <li>For 0.NRG Field: Set <code>NRG_FIELD_ENDPOINT</code> and <code>NRG_FIELD_KEY</code></li>
            <li>For OpenAI: Set <code>OPENAI_API_KEY</code></li>
          </ul>
          <p style={{ marginTop: '0.5rem' }}>
            Change provider by setting <code>IMAGE_PROVIDER</code> to: grok, nrg_field, or openai
          </p>
        </div>
      )}
    </div>
  );
}

export default ImageGenPage;
