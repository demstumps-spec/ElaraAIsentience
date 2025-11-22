import { useState, useEffect } from 'react'
import { Plus, Search, Lock, Calendar, Trash2, Save } from 'lucide-react'
import './DocumentPage.css'

export default function DiariesPage() {
  const [entries, setEntries] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    mood: 'neutral',
    is_private: true
  })

  useEffect(() => {
    fetchEntries()
  }, [])

  const fetchEntries = async () => {
    try {
      const response = await fetch('/api/diaries')
      if (response.ok) {
        const data = await response.json()
        setEntries(data.entries || [])
      }
    } catch (error) {
      console.error('Error fetching diary entries:', error)
    }
  }

  const handleCreate = async () => {
    if (!formData.content.trim()) return

    try {
      const response = await fetch('/api/diaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchEntries()
        setFormData({ title: '', content: '', mood: 'neutral', is_private: true })
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Error creating entry:', error)
    }
  }

  const handleUpdate = async () => {
    if (!selectedEntry) return

    try {
      const response = await fetch(`/api/diaries/${selectedEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchEntries()
        setSelectedEntry(null)
        setIsEditing(false)
        setFormData({ title: '', content: '', mood: 'neutral', is_private: true })
      }
    } catch (error) {
      console.error('Error updating entry:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this diary entry? This cannot be undone.')) return

    try {
      const response = await fetch(`/api/diaries/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchEntries()
        if (selectedEntry?.id === id) {
          setSelectedEntry(null)
        }
      }
    } catch (error) {
      console.error('Error deleting entry:', error)
    }
  }

  const filteredEntries = entries.filter(entry =>
    entry.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.content?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getMoodEmoji = (mood) => {
    const moods = {
      happy: '😊',
      sad: '😢',
      excited: '🤩',
      anxious: '😰',
      calm: '😌',
      angry: '😠',
      grateful: '🙏',
      neutral: '😐'
    }
    return moods[mood] || '📝'
  }

  return (
    <div className="document-page">
      <header className="page-header">
        <div>
          <h1>personal diary</h1>
          <p>private journal for your thoughts and reflections</p>
        </div>
        <button 
          className="create-btn"
          onClick={() => {
            setIsEditing(true)
            setSelectedEntry(null)
            const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
            setFormData({ title: today, content: '', mood: 'neutral', is_private: true })
          }}
        >
          <Plus size={20} />
          New Entry
        </button>
      </header>

      <div className="page-content">
        <aside className="document-sidebar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search entries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="document-list">
            {filteredEntries.map(entry => (
              <div
                key={entry.id}
                className={`document-item glass-card ${selectedEntry?.id === entry.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedEntry(entry)
                  setFormData({
                    title: entry.title || '',
                    content: entry.content || '',
                    mood: entry.mood || 'neutral',
                    is_private: entry.is_private ?? true
                  })
                  setIsEditing(false)
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h3>
                    <span style={{ marginRight: '0.5rem' }}>{getMoodEmoji(entry.mood)}</span>
                    {entry.title}
                  </h3>
                  {entry.is_private && <Lock size={14} color="var(--accent-rose)" />}
                </div>
                <p>{entry.content?.substring(0, 100)}...</p>
                <span className="date">
                  <Calendar size={12} style={{ display: 'inline', marginRight: '0.25rem' }} />
                  {new Date(entry.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}

            {filteredEntries.length === 0 && (
              <div className="empty-state">
                <p>No diary entries found</p>
              </div>
            )}
          </div>
        </aside>

        <main className="document-editor">
          {(isEditing || selectedEntry) ? (
            <div className="editor-container glass-card">
              <input
                type="text"
                className="title-input"
                placeholder="Entry title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>How are you feeling?</label>
                <select
                  value={formData.mood}
                  onChange={(e) => setFormData({ ...formData, mood: e.target.value })}
                  style={{ width: '100%' }}
                >
                  <option value="happy">😊 Happy</option>
                  <option value="sad">😢 Sad</option>
                  <option value="excited">🤩 Excited</option>
                  <option value="anxious">😰 Anxious</option>
                  <option value="calm">😌 Calm</option>
                  <option value="angry">😠 Angry</option>
                  <option value="grateful">🙏 Grateful</option>
                  <option value="neutral">😐 Neutral</option>
                </select>
              </div>

              <textarea
                className="content-input"
                placeholder="Write your thoughts..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={15}
              />

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.is_private}
                  onChange={(e) => setFormData({ ...formData, is_private: e.target.checked })}
                />
                <Lock size={16} />
                Keep private
              </label>

              <div className="editor-actions">
                <button onClick={selectedEntry ? handleUpdate : handleCreate}>
                  <Save size={18} />
                  {selectedEntry ? 'Update Entry' : 'Save Entry'}
                </button>

                {selectedEntry && (
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(selectedEntry.id)}
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-editor glass-card">
              <p>Select an entry or create a new one</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
