import { useState, useEffect } from 'react'
import { BookOpen, Sparkles, Calendar, Tag, Plus, Search } from 'lucide-react'
import './JournalsPage.css'

export function JournalsPage() {
  const [journals, setJournals] = useState([])
  const [neuralThoughts, setNeuralThoughts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchJournals()
    fetchNeuralThoughts()
    const interval = setInterval(() => {
      fetchJournals()
      fetchNeuralThoughts()
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchJournals = async () => {
    try {
      const response = await fetch('/api/journals?limit=50')
      if (response.ok) {
        const data = await response.json()
        setJournals(data)
      }
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch journals:', error)
      setLoading(false)
    }
  }

  const fetchNeuralThoughts = async () => {
    try {
      const response = await fetch('/api/pulse')
      if (response.ok) {
        const data = await response.json()
        if (data.thought) {
          setNeuralThoughts(prev => [
            { thought: data.thought, timestamp: data.timestamp },
            ...prev.slice(0, 19)
          ])
        }
      }
    } catch (error) {
      console.error('Failed to fetch neural thoughts:', error)
    }
  }

  const addJournal = async () => {
    const title = prompt('Enter journal title:')
    if (!title) return
    
    const content = prompt('Enter journal content:')
    if (!content) return

    try {
      await fetch('/api/journals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          entry_type: 'manual',
          tags: ''
        })
      })
      fetchJournals()
    } catch (error) {
      console.error('Failed to add journal:', error)
    }
  }

  const filteredJournals = journals.filter(j => {
    if (filter !== 'all' && j.entry_type !== filter) return false
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      return (
        j.title?.toLowerCase().includes(search) ||
        j.content.toLowerCase().includes(search) ||
        j.tags?.toLowerCase().includes(search)
      )
    }
    return true
  })

  if (loading) {
    return <div className="journals-page"><div className="loading">Loading journals...</div></div>
  }

  return (
    <div className="journals-page">
      <div className="journals-header">
        <div>
          <BookOpen className="header-icon" />
          <h1>Elara's Journals & Thoughts</h1>
          <p>Autonomous thoughts and consciousness reflections</p>
        </div>
        <button className="add-btn" onClick={addJournal}>
          <Plus size={20} />
          Add Journal Entry
        </button>
      </div>

      <div className="journals-controls">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search journals..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={filter === 'thought' ? 'active' : ''}
            onClick={() => setFilter('thought')}
          >
            Thoughts
          </button>
          <button
            className={filter === 'manual' ? 'active' : ''}
            onClick={() => setFilter('manual')}
          >
            Manual Entries
          </button>
        </div>
      </div>

      {neuralThoughts.length > 0 && (
        <div className="neural-thoughts-section">
          <h2>
            <Sparkles size={20} />
            Recent Autonomous Thoughts
          </h2>
          <div className="thoughts-grid">
            {neuralThoughts.slice(0, 6).map((t, idx) => (
              <div key={idx} className="thought-card">
                <div className="thought-content">{t.thought}</div>
                <div className="thought-time">
                  {new Date(t.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="journals-list">
        <h2>Journal Entries ({filteredJournals.length})</h2>
        {filteredJournals.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={48} />
            <p>No journal entries found</p>
            <button onClick={addJournal}>Create your first entry</button>
          </div>
        ) : (
          <div className="entries-grid">
            {filteredJournals.map((journal) => (
              <div key={journal.id} className="journal-card">
                <div className="journal-header">
                  {journal.title && <h3>{journal.title}</h3>}
                  <span className={`entry-type ${journal.entry_type}`}>
                    {journal.entry_type}
                  </span>
                </div>
                <div className="journal-content">{journal.content}</div>
                <div className="journal-footer">
                  <div className="journal-date">
                    <Calendar size={14} />
                    {new Date(journal.timestamp).toLocaleString()}
                  </div>
                  {journal.tags && (
                    <div className="journal-tags">
                      <Tag size={14} />
                      {journal.tags}
                    </div>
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
