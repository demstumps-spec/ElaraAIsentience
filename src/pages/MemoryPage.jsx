import { useState, useEffect } from 'react'
import { Brain, Search, Filter, Tag, Calendar, Star, Trash2, Eye, EyeOff } from 'lucide-react'
import './MemoryPage.css'

export default function MemoryPage() {
  const [memories, setMemories] = useState([])
  const [filteredMemories, setFilteredMemories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('recent')
  const [showFilters, setShowFilters] = useState(true)
  const [loading, setLoading] = useState(true)

  const categories = ['all', 'personal', 'preferences', 'relationships', 'goals', 'events', 'knowledge', 'important']

  useEffect(() => {
    fetchMemories()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [memories, searchQuery, selectedCategory, sortBy])

  const fetchMemories = async () => {
    try {
      const response = await fetch('/api/memories/all')
      if (response.ok) {
        const data = await response.json()
        const allMemories = Object.entries(data).flatMap(([category, mems]) => 
          mems.map(m => ({ ...m, category }))
        )
        setMemories(allMemories)
      }
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch memories:', error)
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...memories]

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(m => m.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(m => 
        m.key?.toLowerCase().includes(query) ||
        m.value?.toLowerCase().includes(query) ||
        m.context?.toLowerCase().includes(query)
      )
    }

    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        break
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        break
      case 'importance':
        filtered.sort((a, b) => b.importance - a.importance)
        break
      case 'accessed':
        filtered.sort((a, b) => b.access_count - a.access_count)
        break
    }

    setFilteredMemories(filtered)
  }

  const deleteMemory = async (memoryId) => {
    if (!confirm('Delete this memory? This cannot be undone.')) return

    try {
      const response = await fetch(`/api/memories/${memoryId}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        setMemories(prev => prev.filter(m => m.id !== memoryId))
      }
    } catch (error) {
      console.error('Failed to delete memory:', error)
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      personal: '#a855f7',
      preferences: '#ec4899',
      relationships: '#f59e0b',
      goals: '#10b981',
      events: '#3b82f6',
      knowledge: '#8b5cf6',
      important: '#ef4444'
    }
    return colors[category] || '#6b7280'
  }

  if (loading) {
    return (
      <div className="memory-page">
        <div className="loading-state">
          <Brain size={48} className="pulse" />
          <p>Loading memories...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="memory-page">
      <div className="memory-header">
        <div className="header-content">
          <Brain size={28} />
          <div>
            <h1>Memory Vault</h1>
            <p>Your stored knowledge and experiences</p>
          </div>
        </div>
        <div className="memory-stats">
          <div className="stat">
            <span className="stat-value">{memories.length}</span>
            <span className="stat-label">Total Memories</span>
          </div>
          <div className="stat">
            <span className="stat-value">{filteredMemories.length}</span>
            <span className="stat-label">Filtered</span>
          </div>
        </div>
      </div>

      <div className="memory-controls">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search memories by keyword, context, or value..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button 
          className="filter-toggle"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={18} />
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {showFilters && (
        <div className="filters-panel">
          <div className="filter-group">
            <label>Category</label>
            <div className="category-pills">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    borderColor: selectedCategory === cat ? getCategoryColor(cat) : 'transparent',
                    background: selectedCategory === cat ? `${getCategoryColor(cat)}15` : 'transparent'
                  }}
                >
                  <Tag size={14} />
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label>Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="recent">Most Recent</option>
              <option value="oldest">Oldest First</option>
              <option value="importance">Importance</option>
              <option value="accessed">Most Accessed</option>
            </select>
          </div>
        </div>
      )}

      <div className="memories-grid">
        {filteredMemories.length === 0 ? (
          <div className="empty-state">
            <Brain size={64} />
            <h3>No memories found</h3>
            <p>Try adjusting your filters or search query</p>
          </div>
        ) : (
          filteredMemories.map((memory) => (
            <div 
              key={memory.id} 
              className="memory-card"
              style={{ borderLeftColor: getCategoryColor(memory.category) }}
            >
              <div className="memory-card-header">
                <div 
                  className="memory-category"
                  style={{ 
                    background: `${getCategoryColor(memory.category)}20`,
                    color: getCategoryColor(memory.category)
                  }}
                >
                  {memory.category}
                </div>
                <div className="memory-importance">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={14} 
                      fill={i < memory.importance ? getCategoryColor(memory.category) : 'none'}
                      color={i < memory.importance ? getCategoryColor(memory.category) : '#444'}
                    />
                  ))}
                </div>
              </div>

              <div className="memory-content">
                {memory.key && (
                  <div className="memory-key">
                    <strong>{memory.key}:</strong>
                  </div>
                )}
                <div className="memory-value">{memory.value}</div>
                {memory.context && memory.context !== memory.value && (
                  <div className="memory-context">
                    <em>"{memory.context}"</em>
                  </div>
                )}
              </div>

              <div className="memory-footer">
                <div className="memory-meta">
                  <span>
                    <Calendar size={14} />
                    {new Date(memory.created_at).toLocaleDateString()}
                  </span>
                  <span>
                    <Eye size={14} />
                    Accessed {memory.access_count}x
                  </span>
                </div>
                <button 
                  className="delete-btn"
                  onClick={() => deleteMemory(memory.id)}
                  title="Delete memory"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
