import { useState, useEffect } from 'react'
import { Plus, Search, BookOpen, Award, Calendar, Trash2, Save } from 'lucide-react'
import './DocumentPage.css'

export default function StudiesPage() {
  const [studies, setStudies] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudy, setSelectedStudy] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    content: '',
    notes: '',
    resources: '',
    progress: 0,
    status: 'in_progress',
    due_date: ''
  })

  useEffect(() => {
    fetchStudies()
  }, [])

  const fetchStudies = async () => {
    try {
      const response = await fetch('/api/studies')
      if (response.ok) {
        const data = await response.json()
        setStudies(data.studies || [])
      }
    } catch (error) {
      console.error('Error fetching studies:', error)
    }
  }

  const handleCreate = async () => {
    if (!formData.title.trim()) return

    try {
      const response = await fetch('/api/studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchStudies()
        setFormData({ title: '', subject: '', content: '', notes: '', resources: '', progress: 0, status: 'in_progress', due_date: '' })
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Error creating study:', error)
    }
  }

  const handleUpdate = async () => {
    if (!selectedStudy) return

    try {
      const response = await fetch(`/api/studies/${selectedStudy.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchStudies()
        setSelectedStudy(null)
        setIsEditing(false)
        setFormData({ title: '', subject: '', content: '', notes: '', resources: '', progress: 0, status: 'in_progress', due_date: '' })
      }
    } catch (error) {
      console.error('Error updating study:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this study material?')) return

    try {
      const response = await fetch(`/api/studies/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchStudies()
        if (selectedStudy?.id === id) {
          setSelectedStudy(null)
        }
      }
    } catch (error) {
      console.error('Error deleting study:', error)
    }
  }

  const filteredStudies = studies.filter(study =>
    study.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    study.subject?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status) => {
    const colors = {
      'in_progress': 'var(--accent-peach)',
      'completed': 'var(--accent-rose)',
      'on_hold': 'var(--text-secondary)'
    }
    return colors[status] || 'var(--text-secondary)'
  }

  return (
    <div className="document-page">
      <header className="page-header">
        <div>
          <h1>studies</h1>
          <p>organize learning materials and track progress</p>
        </div>
        <button 
          className="create-btn"
          onClick={() => {
            setIsEditing(true)
            setSelectedStudy(null)
            setFormData({ title: '', subject: '', content: '', notes: '', resources: '', progress: 0, status: 'in_progress', due_date: '' })
          }}
        >
          <Plus size={20} />
          New Study
        </button>
      </header>

      <div className="page-content">
        <aside className="document-sidebar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search studies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="document-list">
            {filteredStudies.map(study => (
              <div
                key={study.id}
                className={`document-item glass-card ${selectedStudy?.id === study.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedStudy(study)
                  setFormData({
                    title: study.title || '',
                    subject: study.subject || '',
                    content: study.content || '',
                    notes: study.notes || '',
                    resources: study.resources || '',
                    progress: study.progress || 0,
                    status: study.status || 'in_progress',
                    due_date: study.due_date || ''
                  })
                  setIsEditing(false)
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h3>
                    <BookOpen size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                    {study.title}
                  </h3>
                  <Award size={16} color={getStatusColor(study.status)} />
                </div>
                <p>{study.subject}</p>
                <div className="tags">
                  <span className="tag">{study.status.replace('_', ' ')}</span>
                  <span className="tag">{study.progress}% complete</span>
                </div>
                {study.due_date && (
                  <span className="date">
                    <Calendar size={12} style={{ display: 'inline', marginRight: '0.25rem' }} />
                    Due: {new Date(study.due_date).toLocaleDateString()}
                  </span>
                )}
              </div>
            ))}

            {filteredStudies.length === 0 && (
              <div className="empty-state">
                <p>No studies found</p>
              </div>
            )}
          </div>
        </aside>

        <main className="document-editor">
          {(isEditing || selectedStudy) ? (
            <div className="editor-container glass-card">
              <input
                type="text"
                className="title-input"
                placeholder="Study title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />

              <input
                type="text"
                placeholder="Subject or topic..."
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                style={{ marginBottom: '1rem' }}
              />

              <textarea
                className="content-input"
                placeholder="Study content and learning material..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={8}
              />

              <textarea
                placeholder="Personal notes..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={4}
                style={{ marginTop: '1rem' }}
              />

              <textarea
                placeholder="Resources and links..."
                value={formData.resources}
                onChange={(e) => setFormData({ ...formData, resources: e.target.value })}
                rows={3}
                style={{ marginTop: '1rem' }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    style={{ width: '100%' }}
                  >
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Progress (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.progress}
                    onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Due Date</label>
                  <input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div className="editor-actions">
                <button onClick={selectedStudy ? handleUpdate : handleCreate}>
                  <Save size={18} />
                  {selectedStudy ? 'Update Study' : 'Save Study'}
                </button>

                {selectedStudy && (
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(selectedStudy.id)}
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-editor glass-card">
              <p>Select a study or create a new one</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
