import { useState, useEffect } from 'react'
import { Plus, Search, Lightbulb, Star, Trash2, Edit2, Save } from 'lucide-react'
import './DocumentPage.css'

export default function IdeasPage() {
  const [ideas, setIdeas] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIdea, setSelectedIdea] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'creative',
    priority: 'medium',
    is_favorite: false
  })

  useEffect(() => {
    fetchIdeas()
  }, [])

  const fetchIdeas = async () => {
    try {
      const response = await fetch('/api/ideas')
      if (response.ok) {
        const data = await response.json()
        setIdeas(data.ideas || [])
      }
    } catch (error) {
      console.error('Error fetching ideas:', error)
    }
  }

  const handleCreate = async () => {
    if (!formData.title.trim()) return

    try {
      const response = await fetch('/api/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchIdeas()
        setFormData({ title: '', description: '', category: 'creative', priority: 'medium', is_favorite: false })
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Error creating idea:', error)
    }
  }

  const handleUpdate = async () => {
    if (!selectedIdea) return

    try {
      const response = await fetch(`/api/ideas/${selectedIdea.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchIdeas()
        setSelectedIdea(null)
        setIsEditing(false)
        setFormData({ title: '', description: '', category: 'creative', priority: 'medium', is_favorite: false })
      }
    } catch (error) {
      console.error('Error updating idea:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this idea?')) return

    try {
      const response = await fetch(`/api/ideas/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchIdeas()
        if (selectedIdea?.id === id) {
          setSelectedIdea(null)
        }
      }
    } catch (error) {
      console.error('Error deleting idea:', error)
    }
  }

  const filteredIdeas = ideas.filter(idea =>
    idea.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    idea.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="document-page">
      <header className="page-header">
        <div>
          <h1>ideas</h1>
          <p>capture and organize your creative thoughts</p>
        </div>
        <button 
          className="create-btn"
          onClick={() => {
            setIsEditing(true)
            setSelectedIdea(null)
            setFormData({ title: '', description: '', category: 'creative', priority: 'medium', is_favorite: false })
          }}
        >
          <Plus size={20} />
          New Idea
        </button>
      </header>

      <div className="page-content">
        <aside className="document-sidebar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search ideas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="document-list">
            {filteredIdeas.map(idea => (
              <div
                key={idea.id}
                className={`document-item glass-card ${selectedIdea?.id === idea.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedIdea(idea)
                  setFormData({
                    title: idea.title || '',
                    description: idea.description || '',
                    category: idea.category || 'creative',
                    priority: idea.priority || 'medium',
                    is_favorite: idea.is_favorite || false
                  })
                  setIsEditing(false)
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h3>
                    <Lightbulb size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    {idea.title}
                  </h3>
                  {idea.is_favorite && <Star size={16} fill="var(--accent-rose)" color="var(--accent-rose)" />}
                </div>
                <p>{idea.description?.substring(0, 100)}...</p>
                <div className="tags">
                  <span className="tag">{idea.category}</span>
                  <span className="tag">{idea.priority}</span>
                </div>
                <span className="date">{new Date(idea.created_at).toLocaleDateString()}</span>
              </div>
            ))}

            {filteredIdeas.length === 0 && (
              <div className="empty-state">
                <p>No ideas found</p>
              </div>
            )}
          </div>
        </aside>

        <main className="document-editor">
          {(isEditing || selectedIdea) ? (
            <div className="editor-container glass-card">
              <input
                type="text"
                className="title-input"
                placeholder="Idea title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />

              <textarea
                className="content-input"
                placeholder="Describe your idea..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={12}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    style={{ width: '100%' }}
                  >
                    <option value="creative">Creative</option>
                    <option value="business">Business</option>
                    <option value="technical">Technical</option>
                    <option value="personal">Personal</option>
                    <option value="innovation">Innovation</option>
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
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formData.is_favorite}
                  onChange={(e) => setFormData({ ...formData, is_favorite: e.target.checked })}
                />
                <Star size={16} />
                Mark as favorite
              </label>

              <div className="editor-actions">
                <button onClick={selectedIdea ? handleUpdate : handleCreate}>
                  <Save size={18} />
                  {selectedIdea ? 'Update Idea' : 'Save Idea'}
                </button>

                {selectedIdea && (
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(selectedIdea.id)}
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-editor glass-card">
              <p>Select an idea or create a new one</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
