import { useState, useEffect } from 'react'
import { Plus, Search, Monitor, Download, Trash2, Save, Sparkles } from 'lucide-react'
import './DocumentPage.css'

export default function PresentationsPage() {
  const [presentations, setPresentations] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPresentation, setSelectedPresentation] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    slides_data: '',
    template: 'modern'
  })

  useEffect(() => {
    fetchPresentations()
  }, [])

  const fetchPresentations = async () => {
    try {
      const response = await fetch('/api/presentations')
      if (response.ok) {
        const data = await response.json()
        setPresentations(data.presentations || [])
      }
    } catch (error) {
      console.error('Error fetching presentations:', error)
    }
  }

  const handleCreate = async () => {
    if (!formData.title.trim()) return

    try {
      const response = await fetch('/api/presentations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchPresentations()
        setFormData({ title: '', description: '', slides_data: '', template: 'modern' })
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Error creating presentation:', error)
    }
  }

  const handleUpdate = async () => {
    if (!selectedPresentation) return

    try {
      const response = await fetch(`/api/presentations/${selectedPresentation.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchPresentations()
        setSelectedPresentation(null)
        setIsEditing(false)
        setFormData({ title: '', description: '', slides_data: '', template: 'modern' })
      }
    } catch (error) {
      console.error('Error updating presentation:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this presentation?')) return

    try {
      const response = await fetch(`/api/presentations/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchPresentations()
        if (selectedPresentation?.id === id) {
          setSelectedPresentation(null)
        }
      }
    } catch (error) {
      console.error('Error deleting presentation:', error)
    }
  }

  const filteredPresentations = presentations.filter(pres =>
    pres.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pres.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="document-page">
      <header className="page-header">
        <div>
          <h1>presentations</h1>
          <p>create and manage presentation decks with AI assistance</p>
        </div>
        <button 
          className="create-btn"
          onClick={() => {
            setIsEditing(true)
            setSelectedPresentation(null)
            setFormData({ title: '', description: '', slides_data: '', template: 'modern' })
          }}
        >
          <Plus size={20} />
          New Presentation
        </button>
      </header>

      <div className="page-content">
        <aside className="document-sidebar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search presentations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="document-list">
            {filteredPresentations.map(pres => (
              <div
                key={pres.id}
                className={`document-item glass-card ${selectedPresentation?.id === pres.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedPresentation(pres)
                  setFormData({
                    title: pres.title || '',
                    description: pres.description || '',
                    slides_data: pres.slides_data || '',
                    template: pres.template || 'modern'
                  })
                  setIsEditing(false)
                }}
              >
                <h3>
                  <Monitor size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                  {pres.title}
                </h3>
                <p>{pres.description?.substring(0, 100)}...</p>
                <div className="tags">
                  <span className="tag">{pres.template}</span>
                </div>
                <span className="date">{new Date(pres.created_at).toLocaleDateString()}</span>
              </div>
            ))}

            {filteredPresentations.length === 0 && (
              <div className="empty-state">
                <p>No presentations found</p>
              </div>
            )}
          </div>
        </aside>

        <main className="document-editor">
          {(isEditing || selectedPresentation) ? (
            <div className="editor-container glass-card">
              <input
                type="text"
                className="title-input"
                placeholder="Presentation title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />

              <textarea
                placeholder="Description and outline..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                style={{ marginBottom: '1rem' }}
              />

              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Template</label>
                <select
                  value={formData.template}
                  onChange={(e) => setFormData({ ...formData, template: e.target.value })}
                  style={{ width: '100%', marginBottom: '1rem' }}
                >
                  <option value="modern">Modern</option>
                  <option value="classic">Classic</option>
                  <option value="minimal">Minimal</option>
                  <option value="creative">Creative</option>
                  <option value="business">Business</option>
                </select>
              </div>

              <textarea
                className="content-input"
                placeholder="Slides content (JSON format or markdown)..."
                value={formData.slides_data}
                onChange={(e) => setFormData({ ...formData, slides_data: e.target.value })}
                rows={12}
              />

              <div className="editor-actions">
                <button onClick={selectedPresentation ? handleUpdate : handleCreate}>
                  <Save size={18} />
                  {selectedPresentation ? 'Update Presentation' : 'Save Presentation'}
                </button>

                <button style={{ background: 'rgba(168, 85, 247, 0.1)', borderColor: 'rgba(168, 85, 247, 0.3)', color: 'var(--accent-lavender)' }}>
                  <Sparkles size={18} />
                  Generate with AI
                </button>

                <button>
                  <Download size={18} />
                  Export PPTX
                </button>

                {selectedPresentation && (
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(selectedPresentation.id)}
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-editor glass-card">
              <p>Select a presentation or create a new one</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
