import { useState, useEffect } from 'react'
import { Plus, Search, Tag, Trash2, Edit2, Save } from 'lucide-react'
import './DocumentPage.css'

export default function NotesPage() {
  const [notes, setNotes] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedNote, setSelectedNote] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: ''
  })

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    try {
      const response = await fetch('/api/notes')
      if (response.ok) {
        const data = await response.json()
        setNotes(data.notes || [])
      }
    } catch (error) {
      console.error('Error fetching notes:', error)
    }
  }

  const handleCreate = async () => {
    if (!formData.title.trim() || !formData.content.trim()) return

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchNotes()
        setFormData({ title: '', content: '', tags: '' })
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Error creating note:', error)
    }
  }

  const handleUpdate = async () => {
    if (!selectedNote) return

    try {
      const response = await fetch(`/api/notes/${selectedNote.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        fetchNotes()
        setSelectedNote(null)
        setIsEditing(false)
        setFormData({ title: '', content: '', tags: '' })
      }
    } catch (error) {
      console.error('Error updating note:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return

    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchNotes()
        if (selectedNote?.id === id) {
          setSelectedNote(null)
        }
      }
    } catch (error) {
      console.error('Error deleting note:', error)
    }
  }

  const filteredNotes = notes.filter(note =>
    note.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.tags?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="document-page">
      <header className="page-header">
        <div>
          <h1>notes</h1>
          <p>quick capture and organize your thoughts</p>
        </div>
        <button 
          className="create-btn"
          onClick={() => {
            setIsEditing(true)
            setSelectedNote(null)
            setFormData({ title: '', content: '', tags: '' })
          }}
        >
          <Plus size={20} />
          New Note
        </button>
      </header>

      <div className="page-content">
        <aside className="document-sidebar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="document-list">
            {filteredNotes.map(note => (
              <div
                key={note.id}
                className={`document-item glass-card ${selectedNote?.id === note.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedNote(note)
                  setFormData({
                    title: note.title || '',
                    content: note.content || '',
                    tags: note.tags || ''
                  })
                  setIsEditing(false)
                }}
              >
                <h3>{note.title}</h3>
                <p>{note.content?.substring(0, 100)}...</p>
                {note.tags && (
                  <div className="tags">
                    {note.tags.split(',').map((tag, i) => (
                      <span key={i} className="tag">
                        <Tag size={12} />
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
                <span className="date">{new Date(note.created_at).toLocaleDateString()}</span>
              </div>
            ))}

            {filteredNotes.length === 0 && (
              <div className="empty-state">
                <p>No notes found</p>
              </div>
            )}
          </div>
        </aside>

        <main className="document-editor">
          {(isEditing || selectedNote) ? (
            <div className="editor-container glass-card">
              <input
                type="text"
                className="title-input"
                placeholder="Note title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />

              <textarea
                className="content-input"
                placeholder="Start writing..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={15}
              />

              <input
                type="text"
                className="tags-input"
                placeholder="Tags (comma separated)..."
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />

              <div className="editor-actions">
                <button onClick={selectedNote ? handleUpdate : handleCreate}>
                  <Save size={18} />
                  {selectedNote ? 'Update Note' : 'Create Note'}
                </button>

                {selectedNote && (
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(selectedNote.id)}
                  >
                    <Trash2 size={18} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-editor glass-card">
              <p>Select a note or create a new one</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
