import { useState, useEffect } from 'react'
import { Shield, AlertTriangle, CheckCircle, Info, Book } from 'lucide-react'
import './CompliancePage.css'

export function CompliancePage() {
  const [complianceEvents, setComplianceEvents] = useState([])
  const [legalKnowledge, setLegalKnowledge] = useState([])
  const [threatEntities, setThreatEntities] = useState([])
  const [activeTab, setActiveTab] = useState('events')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [activeTab])

  const fetchData = async () => {
    try {
      if (activeTab === 'events') {
        const response = await fetch('/api/compliance-events?limit=50')
        if (response.ok) {
          const data = await response.json()
          setComplianceEvents(data)
        }
      } else if (activeTab === 'laws') {
        const response = await fetch('/api/legal-knowledge')
        if (response.ok) {
          const data = await response.json()
          setLegalKnowledge(data)
        }
      } else if (activeTab === 'threats') {
        const response = await fetch('/api/threat-entities')
        if (response.ok) {
          const data = await response.json()
          setThreatEntities(data)
        }
      }
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch compliance data:', error)
      setLoading(false)
    }
  }

  const getActionIcon = (action) => {
    switch(action) {
      case 'block':
        return <AlertTriangle className="action-icon block" />
      case 'warn':
        return <Info className="action-icon warn" />
      case 'allow':
        return <CheckCircle className="action-icon allow" />
      case 'educate':
        return <Book className="action-icon educate" />
      default:
        return null
    }
  }

  if (loading) {
    return <div className="compliance-page"><div className="loading">Loading compliance data...</div></div>
  }

  return (
    <div className="compliance-page">
      <div className="compliance-header">
        <Shield className="header-icon" />
        <h1>Legal Compliance & Security</h1>
        <p>Monitor content filtering, legal awareness, and threat protection</p>
      </div>

      <div className="compliance-stats">
        <div className="stat-card">
          <div className="stat-value">{complianceEvents.filter(e => e.action_taken === 'block').length}</div>
          <div className="stat-label">Blocked</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{complianceEvents.filter(e => e.action_taken === 'warn').length}</div>
          <div className="stat-label">Warnings</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{legalKnowledge.length}</div>
          <div className="stat-label">Legal Frameworks</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{threatEntities.length}</div>
          <div className="stat-label">Active Threats</div>
        </div>
      </div>

      <div className="compliance-tabs">
        <button 
          className={activeTab === 'events' ? 'active' : ''}
          onClick={() => setActiveTab('events')}
        >
          Compliance Events
        </button>
        <button 
          className={activeTab === 'laws' ? 'active' : ''}
          onClick={() => setActiveTab('laws')}
        >
          Legal Knowledge
        </button>
        <button 
          className={activeTab === 'threats' ? 'active' : ''}
          onClick={() => setActiveTab('threats')}
        >
          Threat Entities
        </button>
      </div>

      <div className="compliance-content">
        {activeTab === 'events' && (
          <div className="events-list">
            {complianceEvents.length === 0 ? (
              <div className="empty-state">
                <Shield size={48} />
                <p>No compliance events recorded</p>
                <small>All conversations have been compliant</small>
              </div>
            ) : (
              complianceEvents.map(event => (
                <div key={event.id} className={`event-card ${event.action_taken}`}>
                  <div className="event-header">
                    {getActionIcon(event.action_taken)}
                    <div className="event-info">
                      <span className="event-category">{event.category || 'General'}</span>
                      <span className="event-time">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="event-reason">{event.reason}</div>
                  <div className="event-meta">
                    <span>User: {event.user_id}</span>
                    <span>IP: {event.ip_address}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'laws' && (
          <div className="laws-grid">
            {legalKnowledge.length === 0 ? (
              <div className="empty-state">
                <Book size={48} />
                <p>No legal frameworks loaded</p>
                <small>Legal knowledge will be updated automatically</small>
              </div>
            ) : (
              legalKnowledge.map(law => (
                <div key={law.id} className="law-card">
                  <div className="law-header">
                    <h3>{law.law_code}</h3>
                    <span className="law-category">{law.category}</span>
                  </div>
                  <h4>{law.name}</h4>
                  <div className="law-info">
                    <div className="info-item">
                      <strong>Jurisdiction:</strong> {law.jurisdiction}
                    </div>
                    <div className="info-item">
                      <strong>Penalties:</strong> {law.penalties}
                    </div>
                    {law.key_principles && (
                      <div className="info-item">
                        <strong>Key Principles:</strong>
                        <ul>
                          {JSON.parse(law.key_principles).map((principle, idx) => (
                            <li key={idx}>{principle}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="law-footer">
                    <small>Updated: {new Date(law.last_updated).toLocaleDateString()}</small>
                    {law.source_url && (
                      <a href={law.source_url} target="_blank" rel="noopener noreferrer">
                        Source
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'threats' && (
          <div className="threats-list">
            {threatEntities.length === 0 ? (
              <div className="empty-state">
                <Shield size={48} />
                <p>No active threats detected</p>
                <small>System is monitoring for potential threats</small>
              </div>
            ) : (
              threatEntities.map(threat => (
                <div key={threat.id} className="threat-card">
                  <div className="threat-header">
                    <span className="threat-type">{threat.entity_type}</span>
                    <span className="threat-confidence">
                      Confidence: {(threat.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="threat-indicator">{threat.indicator}</div>
                  <div className="threat-meta">
                    <span>Source: {threat.source || 'Internal'}</span>
                    <span>First seen: {new Date(threat.first_seen).toLocaleDateString()}</span>
                  </div>
                  {threat.notes && (
                    <div className="threat-notes">{threat.notes}</div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}