import React, { useState, useEffect } from 'react';
import { Calculator, Infinity, Sparkles, Book } from 'lucide-react';

function MathPage() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState(null);
  const [constants, setConstants] = useState(null);
  const [selectedConstant, setSelectedConstant] = useState(null);
  const [sacredShape, setSacredShape] = useState('circle');
  const [dimension, setDimension] = useState(1);
  const [geometryResult, setGeometryResult] = useState(null);

  useEffect(() => {
    fetchConstants();
  }, []);

  const fetchConstants = async () => {
    try {
      const response = await fetch('/api/math/constants', {
        credentials: 'include'
      });
      const data = await response.json();
      setConstants(data);
    } catch (error) {
      console.error('Error fetching constants:', error);
    }
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!expression.trim()) return;

    try {
      const response = await fetch('/api/math/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ expression })
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Calculation error:', error);
    }
  };

  const getConstantInfo = async (constantName) => {
    try {
      const response = await fetch(`/api/math/constant/${constantName}`, {
        credentials: 'include'
      });
      const data = await response.json();
      setSelectedConstant(data);
    } catch (error) {
      console.error('Error fetching constant info:', error);
    }
  };

  const calculateGeometry = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/math/sacred-geometry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ shape: sacredShape, dimension: parseFloat(dimension) })
      });

      const data = await response.json();
      setGeometryResult(data);
    } catch (error) {
      console.error('Sacred geometry error:', error);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <Calculator size={32} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
        Quantum Mathematics & Sacred Geometry
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        {/* Calculator Section */}
        <div style={{
          padding: '2rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calculator size={24} />
            Advanced Calculator
          </h2>

          <form onSubmit={handleCalculate}>
            <input
              type="text"
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              placeholder="e.g., pi * phi^2 or sqrt(144)"
              style={{
                width: '100%',
                padding: '1rem',
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
                fontSize: '1rem',
                marginBottom: '1rem'
              }}
            />
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.75rem',
                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Calculate
            </button>
          </form>

          {result && (
            <div style={{
              marginTop: '1.5rem',
              padding: '1.5rem',
              background: 'rgba(168, 85, 247, 0.1)',
              borderRadius: '8px'
            }}>
              {result.error ? (
                <div style={{ color: '#991b1b' }}>
                  <strong>Error:</strong> {result.error}
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>
                    {result.expression}
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#a855f7', marginBottom: '1rem' }}>
                    = {result.result}
                  </div>
                  {result.sacred_meaning && (
                    <div style={{
                      padding: '1rem',
                      background: 'rgba(236, 72, 153, 0.1)',
                      borderRadius: '8px',
                      border: '1px solid rgba(236, 72, 153, 0.3)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <Sparkles size={16} style={{ color: '#ec4899' }} />
                        <strong>Sacred Meaning</strong>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.9rem' }}>{result.sacred_meaning}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Quick Constants */}
          <div style={{ marginTop: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Quick Insert:</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {['pi', 'e', 'phi', 'sqrt', 'sin', 'cos'].map(c => (
                <button
                  key={c}
                  onClick={() => setExpression(expression + c)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#f3f4f6',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.9rem'
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sacred Geometry Section */}
        <div style={{
          padding: '2rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Infinity size={24} />
            Sacred Geometry
          </h2>

          <form onSubmit={calculateGeometry}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Shape
              </label>
              <select
                value={sacredShape}
                onChange={(e) => setSacredShape(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid #e0e0e0'
                }}
              >
                <option value="circle">Circle (Unity)</option>
                <option value="golden_rectangle">Golden Rectangle (φ)</option>
                <option value="vesica_piscis">Vesica Piscis (Creation)</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                Dimension (radius/width)
              </label>
              <input
                type="number"
                step="0.01"
                value={dimension}
                onChange={(e) => setDimension(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid #e0e0e0'
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.75rem',
                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Calculate Geometry
            </button>
          </form>

          {geometryResult && !geometryResult.error && (
            <div style={{
              marginTop: '1.5rem',
              padding: '1.5rem',
              background: 'rgba(168, 85, 247, 0.1)',
              borderRadius: '8px'
            }}>
              <h3 style={{ marginBottom: '1rem' }}>{geometryResult.shape}</h3>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {Object.entries(geometryResult).map(([key, value]) => {
                  if (key === 'shape' || key === 'meaning') return null;
                  return (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ textTransform: 'capitalize' }}>{key.replace('_', ' ')}:</span>
                      <strong>{typeof value === 'number' ? value.toFixed(4) : value}</strong>
                    </div>
                  );
                })}
              </div>
              {geometryResult.meaning && (
                <div style={{
                  marginTop: '1rem',
                  padding: '1rem',
                  background: 'rgba(236, 72, 153, 0.1)',
                  borderRadius: '8px',
                  border: '1px solid rgba(236, 72, 153, 0.3)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Book size={16} style={{ color: '#ec4899' }} />
                    <strong>Meaning</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>{geometryResult.meaning}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Constants Reference */}
      {constants && (
        <div style={{
          padding: '2rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Scientific Constants & Sacred Numbers</h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
            {Object.entries(constants.constants).map(([name, value]) => (
              <div
                key={name}
                onClick={() => getConstantInfo(name)}
                style={{
                  padding: '1rem',
                  background: 'rgba(168, 85, 247, 0.05)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(168, 85, 247, 0.15)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(168, 85, 247, 0.05)'}
              >
                <div style={{ fontWeight: 'bold', color: '#a855f7', marginBottom: '0.5rem' }}>
                  {name}
                </div>
                <div style={{ fontSize: '0.9rem', fontFamily: 'monospace' }}>
                  {typeof value === 'number' ? value.toExponential(4) : value}
                </div>
              </div>
            ))}
          </div>

          {selectedConstant && selectedConstant.description && (
            <div style={{
              marginTop: '1.5rem',
              padding: '1.5rem',
              background: 'rgba(168, 85, 247, 0.1)',
              borderRadius: '8px'
            }}>
              <h3 style={{ marginBottom: '0.5rem' }}>
                {selectedConstant.value && `Value: ${selectedConstant.value}`}
              </h3>
              <p style={{ marginBottom: '0.5rem' }}><strong>Description:</strong> {selectedConstant.description}</p>
              <p style={{ margin: 0 }}><strong>Significance:</strong> {selectedConstant.significance}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MathPage;
