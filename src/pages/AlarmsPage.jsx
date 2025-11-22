import { useState, useEffect } from 'react'
import { Plus, Search, Bell, Clock, Repeat, Trash2, Save } from 'lucide-react'
import './DocumentPage.css'

export default function AlarmsPage() {
  const [alarms, setAlarms] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedAlarm, setSelectedAlarm] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    alarm_time: '',
    repeat_pattern: 'none',
    is_active: true,
    priority: 'normal'
  })

  useEffect(() => {
    fetchAlarms()
  }, [])

  const fetchAlarms = async () => {
    try {
      const response = await fetch('/api/alarms')
      if (response.ok) {
        const data = await response.json()
        setAlarms(data.alarms || [])
      }
    } catch (error) {
      console.error('Error fetching alarms:', error)
    }
  }

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.alarm_time) return

    try {
      const response = await fetch('/api/alarms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchAlarms()
        setFormData({ title: '', description: '', alarm_time: '', repeat_pattern: 'none', is_active: true, priority: 'normal' })
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Error creating alarm:', error)
    }
  }

  const handleUpdate = async () => {
    if (!selectedAlarm) return

    try {
      const response = await fetch(`/api/alarms/${selectedAlarm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchAlarms()
        setSelectedAlarm(null)
        setIsEditing(false)
        setFormData({ title: '', description: '', alarm_time: '', repeat_pattern: 'none', is_active: true, priority: 'normal' })
      }
    } catch (error) {
      console.error('Error updating alarm:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this alarm?')) return

    try {
      const response = await fetch(`/api/alarms/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchAlarms()
        if (selectedAlarm?.id === id) {
          setSelectedAlarm(null)
        }
      }
    } catch (error) {
      console.error('Error deleting alarm:', error)
    }
  }

  const toggleAlarm = async (alarm) => {
    try {
      const response = await fetch(`/api/alarms/${alarm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...alarm, is_active: !alarm.is_active })
      })

      if (response.ok) {
        fetchAlarms()
      }
    } catch (error) {
      console.error('Error toggling alarm:', error)
    }
  }

  const filteredAlarms = alarms.filter(alarm =>
    alarm.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    alarm.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="document-page">
      <header className="page-header">
        <div>
          <h1>alarms & reminders</h1>
          <p>schedule and manage your time-based alerts</p>
        </div>
        <button 
          className="create-btn"
          onClick={() => {
            setIsEditing(true)
            setSelectedAlarm(null)
            const now = new Date()
            now.setMinutes(now.getMinutes() + 30)
            setFormData({ title: '', description: '', alarm_time: now.toISOString().slice(0, 16), repeat_pattern: 'none', is_active: true, priority: 'normal' })
          }}
        >
          <Plus size={20} />
          New Alarm
        </button>
      </header>

      <div className="page-content">
        <aside className="document-sidebar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search alarms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="document-list">
            {filteredAlarms.map(alarm => (
              <div
                key={alarm.id}
                className={`document-item glass-card ${selectedAlarm?.id === alarm.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedAlarm(alarm)
                  setFormData({
                    title: alarm.title || '',
                    description: alarm.description || '',
                    alarm_time: alarm.alarm_time ? new Date(alarm.alarm_time).toISOString().slice(0, 16) : '',
                    repeat_pattern: alarm.repeat_pattern || 'none',
                    is_active: alarm.is_active ?? true,
                    priority: alarm.priority || 'normal'
                  })
                  setIsEditing(false)
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h3>
                    <Bell size={16} style={{ display: 'inline', marginRight: '0.5rem', color: alarm.is_active ? 'var(--accent-rose)' : 'var(--text-secondary)' }} />
                    {alarm.title}
                  </h3>
                  <label 
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleAlarm(alarm)
                    }}
                    style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
                  >
                    <input 
                      type="checkbox" 
                      checked={alarm.is_active}
                      onChange={() => {}}
                      style={{ marginRight: '0.25rem' }}
                    />
                  </label>
                </div>
                <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0' }}>
                  <Clock size={14} />
                  {new Date(alarm.alarm_time).toLocaleString()}
                </p>
                {alarm.repeat_pattern && alarm.repeat_pattern !== 'none' && (
                  <div className="tags">
                    <span className="tag">
                      <Repeat size={12} />
                      {alarm.repeat_pattern}
                    </span>
                  </div>
                )}
              </div>
            ))}

            {filteredAlarms.length === 0 && (
              <div className="empty-state">
                <p>No alarms found</p>
              </div>
            )}
          </div>
        </aside>

        <main className="document-editor">
          {(isEditing || selectedAlarm) ? (
            <div className="editor-container glass-card">
              <input
                type="text"
                className="title-input"
                placeholder="Alarm title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />

              <textarea
                placeholder="Description (optional)..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                style={{ marginBottom: '1rem' }}
              />

              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Date & Time</label>
                <input
                  type="datetime-local"
                  value={formData.alarm_time}
                  onChange={(e) => setFormData({ ...formData, alarm_time: e.target.value })}
                  style={{ width: '100%', marginBottom: '1rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Repeat Pattern</label>
                  <select
                    value={formData.repeat_pattern}
                    onChange={(e) => setFormData({ ...formData, repeat_pattern: e.target.value })}
                    style={{ width: '100%' }}
                  >
                    <option value="none">Never</option>
                    <option value="daily">Daily</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    style={{ width: '100%' }}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                />
                <Bell size={16} />
                Alarm is active
              </label>

              <div className="editor-actions">
                <button onClick={selectedAlarm ? handleUpdate : handleCreate}>
                  <Save size={18} />
                  {selectedAlarm ? 'Update Alarm' : 'Create Alarm'}
                </button>

                {selectedAlarm && (
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(selectedAlarm.id)}
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-editor glass-card">
              <p>Select an alarm or create a new one</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
