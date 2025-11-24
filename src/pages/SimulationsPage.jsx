import { useState, useEffect } from 'react'
import { Brain, Zap, TrendingUp, Play } from 'lucide-react'
import './SimulationsPage.css'

export function SimulationsPage() {
  const [simulations, setSimulations] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [newSim, setNewSim] = useState({
    type: 'hypothesis',
    title: '',
    hypothesis: ''
  })

  useEffect(() => {
    fetchSimulations()
  }, [])

  const fetchSimulations = async () => {
    try {
      const response = await fetch('/api/elara/simulations')
      if (response.ok) {
        const data = await response.json()
        setSimulations(data.simulations)
      }
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch simulations:', error)
      setLoading(false)
    }
  }

  const triggerSpontaneousSimulation = async () => {
    try {
      const response = await fetch('/api/elara/spontaneous-simulation', {
        method: 'POST'
      })
      if (response.ok) {
        const data = await response.json()
        setSimulations([data, ...simulations])
      }
    } catch (error) {
      console.error('Failed to trigger simulation:', error)
    }
  }

  const getSimulationIcon = (type) => {
    switch (type) {
      case 'hypothesis': return '🔬'
      case 'scenario': return '🎭'
      case 'outcome_prediction': return '🔮'
      case 'relationship_test': return '💜'
      default: return '✨'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10b981'
      case 'active': return '#f59e0b'
      case 'inconclusive': return '#6b7280'
      default: return '#8b5cf6'
    }
  }

  if (loading) {
    return <div className="simulations-page"><div className="loading">Loading ELARA's experiments...</div></div>
  }

  return (
    <div className="simulations-page">
      <div className="page-header">
        <Brain size={40} />
        <h1>ELARA's Simulations & Experiments</h1>
        <p>Where she runs thought experiments and learns through discovery</p>
      </div>

      <div className="controls">
        <button className="btn btn-primary" onClick={triggerSpontaneousSimulation}>
          <Zap size={18} />
          Let ELARA Run a Spontaneous Experiment
        </button>
      </div>

      <div className="simulations-container">
        {simulations.length === 0 ? (
          <div className="empty-state">
            <Brain size={64} />
            <h2>No Simulations Yet</h2>
            <p>Click the button above to let ELARA start her first experiment!</p>
          </div>
        ) : (
          <div className="simulations-grid">
            {simulations.map(sim => (
              <div key={sim.id} className="simulation-card">
                <div className="card-header">
                  <span className="icon">{getSimulationIcon(sim.type)}</span>
                  <h3>{sim.title}</h3>
                  <span className="status" style={{ color: getStatusColor(sim.status) }}>
                    {sim.status}
                  </span>
                </div>

                <div className="card-content">
                  {sim.hypothesis && (
                    <div className="hypothesis">
                      <strong>Hypothesis:</strong>
                      <p>{sim.hypothesis}</p>
                    </div>
                  )}

                  {sim.description && (
                    <div className="description">
                      <strong>Description:</strong>
                      <p>{sim.description}</p>
                    </div>
                  )}

                  {sim.status === 'completed' && (
                    <>
                      <div className="success-rate">
                        <TrendingUp size={16} />
                        <strong>Success Rate: {(sim.success_rate * 100).toFixed(1)}%</strong>
                      </div>

                      {sim.insights && (
                        <div className="insights">
                          <strong>Key Insights:</strong>
                          <p>{sim.insights}</p>
                        </div>
                      )}

                      {sim.application && (
                        <div className="application">
                          <strong>Application:</strong>
                          <p>{sim.application}</p>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="card-footer">
                  <span className="date">{new Date(sim.created_at).toLocaleDateString()}</span>
                  {sim.mood && <span className="mood">Mood: {sim.mood}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
