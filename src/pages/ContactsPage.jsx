import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Building2, Star, Plus, Search, Edit2, Trash2 } from 'lucide-react';

function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    notes: ''
  });

  useEffect(() => {
    fetchContacts();
  }, [searchTerm, showFavoritesOnly]);

  const fetchContacts = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (showFavoritesOnly) params.append('favorites', 'true');
      
      const response = await fetch(`/api/contacts?${params}`, {
        credentials: 'include'
      });
      const data = await response.json();
      setContacts(data.contacts || []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const url = editingContact 
        ? `/api/contacts/${editingContact.id}`
        : '/api/contacts';
      
      const method = editingContact ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        fetchContacts();
        setShowForm(false);
        setEditingContact(null);
        setFormData({ name: '', email: '', phone: '', company: '', notes: '' });
      }
    } catch (error) {
      console.error('Error saving contact:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this contact?')) return;
    
    try {
      const response = await fetch(`/api/contacts/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchContacts();
      }
    } catch (error) {
      console.error('Error deleting contact:', error);
    }
  };

  const toggleFavorite = async (id) => {
    try {
      const response = await fetch(`/api/contacts/${id}/favorite`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        fetchContacts();
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const startEdit = (contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      email: contact.email || '',
      phone: contact.phone || '',
      company: contact.company || '',
      notes: contact.notes || ''
    });
    setShowForm(true);
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '2rem'
      }}>
        <h1 style={{ margin: 0 }}>Contacts</h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingContact(null);
            setFormData({ name: '', email: '', phone: '', company: '', notes: '' });
          }}
          style={{
            padding: '0.75rem 1.5rem',
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <Plus size={20} />
          Add Contact
        </button>
      </div>

      {/* Search and Filters */}
      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={20} style={{ 
            position: 'absolute', 
            left: '1rem', 
            top: '50%', 
            transform: 'translateY(-50%)',
            color: '#999'
          }} />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 0.75rem 0.75rem 3rem',
              borderRadius: '8px',
              border: '1px solid #ddd'
            }}
          />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={showFavoritesOnly}
            onChange={(e) => setShowFavoritesOnly(e.target.checked)}
          />
          <Star size={18} style={{ color: '#fbbf24' }} />
          Favorites Only
        </label>
      </div>

      {/* Contact Form */}
      {showForm && (
        <div style={{
          marginBottom: '2rem',
          padding: '2rem',
          background: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <h2>{editingContact ? 'Edit Contact' : 'New Contact'}</h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <input
              type="text"
              placeholder="Name *"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }}
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }}
            />
            <input
              type="tel"
              placeholder="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }}
            />
            <input
              type="text"
              placeholder="Company"
              value={formData.company}
              onChange={(e) => setFormData({...formData, company: e.target.value})}
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }}
            />
            <textarea
              placeholder="Notes"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={3}
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }}
            />
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" style={{
                padding: '0.75rem 1.5rem',
                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                {editingContact ? 'Update' : 'Create'} Contact
              </button>
              <button type="button" onClick={() => {
                setShowForm(false);
                setEditingContact(null);
              }} style={{
                padding: '0.75rem 1.5rem',
                background: '#gray',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contacts Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '1rem'
      }}>
        {contacts.map(contact => (
          <div key={contact.id} style={{
            padding: '1.5rem',
            background: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            position: 'relative'
          }}>
            <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
              <Star
                size={20}
                onClick={() => toggleFavorite(contact.id)}
                style={{ 
                  cursor: 'pointer',
                  fill: contact.favorite ? '#fbbf24' : 'none',
                  color: contact.favorite ? '#fbbf24' : '#ccc'
                }}
              />
              <Edit2 size={18} onClick={() => startEdit(contact)} style={{ cursor: 'pointer', color: '#a855f7' }} />
              <Trash2 size={18} onClick={() => handleDelete(contact.id)} style={{ cursor: 'pointer', color: '#ef4444' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <User size={24} style={{ color: '#a855f7' }} />
              <h3 style={{ margin: 0 }}>{contact.name}</h3>
            </div>

            {contact.email && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <Mail size={16} style={{ color: '#6b7280' }} />
                <span>{contact.email}</span>
              </div>
            )}

            {contact.phone && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <Phone size={16} style={{ color: '#6b7280' }} />
                <span>{contact.phone}</span>
              </div>
            )}

            {contact.company && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <Building2 size={16} style={{ color: '#6b7280' }} />
                <span>{contact.company}</span>
              </div>
            )}

            {contact.notes && (
              <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#6b7280', fontStyle: 'italic' }}>
                {contact.notes}
              </p>
            )}
          </div>
        ))}
      </div>

      {contacts.length === 0 && (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem', 
          color: '#999',
          fontSize: '1.1rem'
        }}>
          <User size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <p>No contacts found. Add your first contact!</p>
        </div>
      )}
    </div>
  );
}

export default ContactsPage;
