import React, { useState } from 'react';
import { Mail, Send, Inbox, AlertCircle } from 'lucide-react';

function EmailPage() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [composing, setComposing] = useState(false);
  const [composeData, setComposeData] = useState({
    to: '',
    subject: '',
    body: ''
  });

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <Mail size={32} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
        Email Management
      </h1>

      {/* Gmail Integration Notice */}
      <div style={{
        padding: '1.5rem',
        background: 'rgba(59, 130, 246, 0.1)',
        border: '1px solid rgba(59, 130, 246, 0.3)',
        borderRadius: '12px',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
          <AlertCircle size={24} style={{ color: '#3b82f6', flexShrink: 0, marginTop: '0.25rem' }} />
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#3b82f6' }}>Gmail Integration Active</h3>
            <p style={{ margin: '0 0 1rem 0', fontSize: '0.95rem', color: '#666' }}>
              Your Gmail account is connected and ready. Email operations require client-side JavaScript integration
              to complete the OAuth flow and make Gmail API calls.
            </p>
            <div style={{
              padding: '1rem',
              background: 'rgba(255, 255, 255, 0.5)',
              borderRadius: '8px',
              fontSize: '0.9rem',
              fontFamily: 'monospace'
            }}>
              <div style={{ marginBottom: '0.5rem', fontWeight: 'bold' }}>Implementation Status:</div>
              <div style={{ color: '#059669' }}>✓ Gmail connector installed and authenticated</div>
              <div style={{ color: '#059669' }}>✓ Backend API endpoints ready (/api/email/inbox, /api/email/send)</div>
              <div style={{ color: '#f59e0b' }}>⚠ Frontend requires googleapis npm package integration</div>
              <div style={{ color: '#f59e0b' }}>⚠ OAuth client instantiation needed in JavaScript</div>
            </div>
            <div style={{ marginTop: '1rem', fontSize: '0.9rem' }}>
              <strong>Next Steps:</strong>
              <ol style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                <li>Install googleapis package: <code>npm install googleapis</code></li>
                <li>Use the integration code snippet from the Gmail blueprint to create authenticated client</li>
                <li>Call Gmail API methods: gmail.users.messages.list() for inbox, gmail.users.messages.send() for sending</li>
                <li>Update this component to fetch and display real email data</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Placeholder UI */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '2rem',
        minHeight: '400px'
      }}>
        {/* Sidebar */}
        <div style={{
          padding: '1.5rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          height: 'fit-content'
        }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Inbox size={20} />
            Folders
          </h3>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <div style={{
              padding: '0.75rem',
              background: 'rgba(168, 85, 247, 0.1)',
              borderRadius: '8px',
              cursor: 'pointer'
            }}>
              Inbox (0)
            </div>
            <div style={{ padding: '0.75rem', cursor: 'pointer' }}>Sent</div>
            <div style={{ padding: '0.75rem', cursor: 'pointer' }}>Drafts</div>
            <div style={{ padding: '0.75rem', cursor: 'pointer' }}>Trash</div>
          </div>

          <button
            onClick={() => setComposing(!composing)}
            style={{
              marginTop: '1.5rem',
              width: '100%',
              padding: '0.75rem',
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              fontWeight: 'bold'
            }}
          >
            <Send size={18} />
            Compose
          </button>
        </div>

        {/* Main Area */}
        <div style={{
          padding: '1.5rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          {composing ? (
            <div>
              <h3 style={{ marginBottom: '1rem' }}>New Message</h3>
              <form style={{ display: 'grid', gap: '1rem' }}>
                <input
                  type="email"
                  placeholder="To"
                  value={composeData.to}
                  onChange={(e) => setComposeData({...composeData, to: e.target.value})}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #ddd'
                  }}
                />
                <input
                  type="text"
                  placeholder="Subject"
                  value={composeData.subject}
                  onChange={(e) => setComposeData({...composeData, subject: e.target.value})}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #ddd'
                  }}
                />
                <textarea
                  placeholder="Message body"
                  value={composeData.body}
                  onChange={(e) => setComposeData({...composeData, body: e.target.value})}
                  rows={10}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #ddd',
                    resize: 'vertical'
                  }}
                />
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button
                    type="button"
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
                    <Send size={18} />
                    Send (Requires Gmail JS Client)
                  </button>
                  <button
                    type="button"
                    onClick={() => setComposing(false)}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#e5e7eb',
                      color: '#374151',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '300px',
              color: '#9ca3af'
            }}>
              <Inbox size={64} style={{ marginBottom: '1rem', opacity: 0.5 }} />
              <p style={{ fontSize: '1.1rem' }}>Your inbox is empty</p>
              <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                Once Gmail JS client is integrated, your emails will appear here
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EmailPage;
