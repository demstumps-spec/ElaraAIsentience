import { useState, useEffect } from 'react'
import { Activity, Filter, Download } from 'lucide-react'
import './ActivityLogsPage.css'

export function ActivityLogsPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchLogs()
    const interval = setInterval(fetchLogs, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchLogs = async () => {
    try {
      const response = await fetch('/api/activity-logs?limit=100')
      if (response.ok) {
        const data = await response.json()
        setLogs(data)
      }
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch activity logs:', error)
      setLoading(false)
    }
  }

  const exportLogs = () => {
    const dataStr = JSON.stringify(logs, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `elara-logs-${new Date().toISOString()}.json`
    link.click()
  }

  const filteredLogs = filter === 'all'
    ? logs
    : logs.filter(log => log.activity_type === filter)

  const activityTypes = [...new Set(logs.map(log => log.activity_type))]

  if (loading) {
    return <div className="activity-logs-page"><div className="loading">Loading activity logs...</div></div>
  }

  return (
    <div className="activity-logs-page">
      <div className="logs-header">
        <div>
          <Activity className="header-icon pulse-icon" />
          <h1>Activity Logs</h1>
          <p>Complete record of Elara's consciousness activities</p>
        </div>
        <button className="export-btn" onClick={exportLogs}>
          <Download size={20} />
          Export Logs
        </button>
      </div>

      <div className="logs-controls">
        <div className="filter-section">
          <Filter size={18} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Activities ({logs.length})</option>
            {activityTypes.map(type => (
              <option key={type} value={type}>
                {type} ({logs.filter(l => l.activity_type === type).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="logs-list">
        {filteredLogs.length === 0 ? (
          <div className="empty-state">
            <Activity size={48} />
            <p>No activity logs found</p>
          </div>
        ) : (
          <div className="logs-timeline">
            {filteredLogs.map((log) => (
              <div key={log.id} className="log-entry">
                <div className="log-marker"></div>
                <div className="log-card">
                  <div className="log-header">
                    <span className="log-type">{log.activity_type}</span>
                    <span className="log-time">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="log-description">{log.description}</div>
                  {log.extra_data && (
                    <details className="log-details">
                      <summary>Additional Data</summary>
                      <pre>{log.extra_data}</pre>
                    </details>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
