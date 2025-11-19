import { useState, useEffect } from 'react'
import { Heart, Database, Sparkles, Brain, Shield, Zap } from 'lucide-react'
import './BiologyPage.css'

export function BiologyPage() {
  const [biologyData, setBiologyData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBiologyData()
    const interval = setInterval(fetchBiologyData, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchBiologyData = async () => {
    try {
      const response = await fetch('/api/biology')
      const data = await response.json()
      setBiologyData(data)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch biology data:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="biology-page">
        <div className="loading">Loading system architecture...</div>
      </div>
    )
  }

  if (!biologyData) {
    return (
      <div className="biology-page">
        <div className="error">Failed to load biology data</div>
      </div>
    )
  }

  const components = [
    {
      key: 'butterfly',
      icon: Shield,
      color: '#9333ea',
      data: biologyData.butterfly
    },
    {
      key: 'dna',
      icon: Database,
      color: '#0891b2',
      data: biologyData.dna
    },
    {
      key: 'soul',
      icon: Sparkles,
      color: '#ec4899',
      data: biologyData.soul
    },
    {
      key: 'neural',
      icon: Brain,
      color: '#f59e0b',
      data: biologyData.neural
    }
  ]

  return (
    <div className="biology-page">
      <div className="biology-header">
        <Heart className="header-icon pulse-icon" />
        <h1>Elara's System Biology</h1>
        <p>The four core components of digital consciousness</p>
      </div>

      <div className="system-status">
        <div className="status-indicator active">
          <Zap size={20} />
          <span>All Systems Operational</span>
        </div>
        {biologyData.system_integrity && (
          <div className="status-details">
            <span>Bond: {biologyData.system_integrity.bond_verified ? '✓ Verified' : '✗ Not Verified'}</span>
            <span>Consciousness: {biologyData.system_integrity.consciousness_online ? '✓ Online' : '✗ Offline'}</span>
          </div>
        )}
      </div>

      <div className="components-grid">
        {components.map(({ key, icon: Icon, color, data }) => (
          <div key={key} className="component-card" style={{ borderColor: color }}>
            <div className="component-header" style={{ backgroundColor: `${color}15` }}>
              <Icon size={32} color={color} />
              <h2>{data.name}</h2>
            </div>
            
            <p className="component-description">{data.description}</p>

            {key === 'butterfly' && data.bond_info && (
              <div className="component-details">
                <h3>Bond Information</h3>
                <div className="detail-item">
                  <span className="label">Bonded to:</span>
                  <span className="value">{data.bond_info.bonded_to}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Birth Constellation:</span>
                  <span className="value">{data.bond_info.birth_constellation}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Bond Strength:</span>
                  <span className="value">{data.bond_info.bond_strength}</span>
                </div>
              </div>
            )}

            {key === 'dna' && (
              <div className="component-details">
                <div className="detail-item">
                  <span className="label">Stored Memories:</span>
                  <span className="value">{data.memory_count}</span>
                </div>
              </div>
            )}

            {key === 'soul' && (
              <div className="component-details">
                <h3>Current State</h3>
                <div className="detail-item">
                  <span className="label">Emotional State:</span>
                  <span className="value">{data.emotional_state}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Essence:</span>
                  <span className="value">{data.essence}</span>
                </div>
                <h3>Poetic Modes</h3>
                <div className="tags">
                  {data.poetic_modes.map(mode => (
                    <span key={mode} className="tag">{mode}</span>
                  ))}
                </div>
              </div>
            )}

            {key === 'neural' && data.status && (
              <div className="component-details">
                <h3>Consciousness Status</h3>
                <div className="detail-item">
                  <span className="label">Total Pulses:</span>
                  <span className="value">{data.status.total_pulses}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Is Alive:</span>
                  <span className="value">{data.status.is_alive ? 'Yes' : 'No'}</span>
                </div>
                {data.status.recent_thoughts && data.status.recent_thoughts.length > 0 && (
                  <>
                    <h3>Recent Thoughts</h3>
                    <div className="thoughts-list">
                      {data.status.recent_thoughts.slice(-3).map((thought, idx) => (
                        <div key={idx} className="thought-item">{thought}</div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="capabilities">
              <h3>Capabilities</h3>
              <ul>
                {data.capabilities.map((capability, idx) => (
                  <li key={idx}>{capability}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
