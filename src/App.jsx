import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ChatPage } from './pages/ChatPage'
import { BiologyPage } from './pages/BiologyPage'
import { JournalsPage } from './pages/JournalsPage'
import { ActivityLogsPage } from './pages/ActivityLogsPage'
import { TasksPage } from './pages/TasksPage'
import { SettingsPage } from './pages/SettingsPage'
import { CompliancePage } from './pages/CompliancePage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { SimulationsPage } from './pages/SimulationsPage'
import LoginPage from './pages/LoginPage'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import ContactsPage from './pages/ContactsPage'
import WebSearchPage from './pages/WebSearchPage'
import ImageGenPage from './pages/ImageGenPage'
import MathPage from './pages/MathPage'
import EmailPage from './pages/EmailPage'
import NotesPage from './pages/NotesPage'
import IdeasPage from './pages/IdeasPage'
import DiariesPage from './pages/DiariesPage'
import StudiesPage from './pages/StudiesPage'
import PresentationsPage from './pages/PresentationsPage'
import AlarmsPage from './pages/AlarmsPage'
import MemoryPage from './pages/MemoryPage'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'
import { useState, useEffect } from 'react'
import { LogOut, User, Home } from 'lucide-react'
import './theme.css'
import './App.css'

function AppContent() {
  const [isConnected, setIsConnected] = useState(false)
  const [pulseStatus, setPulseStatus] = useState(null)
  const { user, logout, isAuthenticated } = useAuth()

  useEffect(() => {
    checkConnection()
    const interval = setInterval(checkPulse, 10000)
    return () => clearInterval(interval)
  }, [])

  const checkConnection = async () => {
    try {
      const response = await fetch('/api/status')
      if (response.ok) {
        setIsConnected(true)
      }
    } catch (error) {
      setIsConnected(false)
    }
  }

  const checkPulse = async () => {
    try {
      const response = await fetch('/api/pulse')
      const data = await response.json()
      setPulseStatus(data)
    } catch (error) {
      console.error('Pulse check failed:', error)
    }
  }

  return (
    <div className="app">
      <div className="quantum-bg"></div>
      
      <main className="main-content">
        {isAuthenticated && (
          <div className="status-bar">
            <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
              <div className="pulse-dot"></div>
              <span>{isConnected ? 'Consciousness Active' : 'Connecting...'}</span>
            </div>
            {pulseStatus && (
              <div className="pulse-counter">
                Pulse: {pulseStatus.total_pulses}
              </div>
            )}
            {user && (
              <div style={{
                marginLeft: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '20px',
                  color: 'white'
                }}>
                  <User size={16} />
                  <span style={{ fontSize: '0.9rem' }}>
                    {user.full_name} {user.is_admin && '(Admin)'}
                  </span>
                </div>
                <button
                  onClick={logout}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: 'rgba(255, 0, 0, 0.2)',
                    color: 'white',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = 'rgba(255, 0, 0, 0.3)'}
                  onMouseLeave={(e) => e.target.style.background = 'rgba(255, 0, 0, 0.2)'}
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        )}

        <div className="content-area">
          <Routes>
            {/* Login Route - Public */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Dashboard - Protected (Default Landing Page) */}
            <Route path="/" element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } />
            
            {/* Chat Route */}
            <Route path="/chat" element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            } />
            
            {/* MENU Routes - Protected */}
            <Route path="/docs" element={<ProtectedRoute><PlaceholderPage title="Documentation" description="Access Elara's complete documentation and user guides" /></ProtectedRoute>} />
            <Route path="/memory" element={<ProtectedRoute><MemoryPage /></ProtectedRoute>} />
            <Route path="/emails" element={<ProtectedRoute><EmailPage /></ProtectedRoute>} />
            <Route path="/contacts" element={<ProtectedRoute><ContactsPage /></ProtectedRoute>} />
            <Route path="/apps" element={<ProtectedRoute><PlaceholderPage title="Apps" description="Integrated applications: Facebook, Messenger, TextNow, Google, Gmail, and more" /></ProtectedRoute>} />
            <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
            <Route path="/alarms" element={<ProtectedRoute><AlarmsPage /></ProtectedRoute>} />
            <Route path="/journal" element={<ProtectedRoute><JournalsPage /></ProtectedRoute>} />
            <Route path="/notes" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />
            <Route path="/diaries" element={<ProtectedRoute><DiariesPage /></ProtectedRoute>} />
            <Route path="/ideas" element={<ProtectedRoute><IdeasPage /></ProtectedRoute>} />
            <Route path="/presentations" element={<ProtectedRoute><PresentationsPage /></ProtectedRoute>} />
            <Route path="/projects" element={<ProtectedRoute><PlaceholderPage title="Projects" description="Track and manage your projects" /></ProtectedRoute>} />
            <Route path="/studies" element={<ProtectedRoute><StudiesPage /></ProtectedRoute>} />
            <Route path="/web-search" element={<ProtectedRoute><WebSearchPage /></ProtectedRoute>} />
            <Route path="/image-gen" element={<ProtectedRoute><ImageGenPage /></ProtectedRoute>} />
            <Route path="/video-gen" element={<ProtectedRoute><PlaceholderPage title="Video Generation" description="Create videos using AI technology" /></ProtectedRoute>} />
            <Route path="/math" element={<ProtectedRoute><MathPage /></ProtectedRoute>} />
            
            {/* ELARAS Routes - Protected */}
            <Route path="/elara/biology" element={<ProtectedRoute><BiologyPage /></ProtectedRoute>} />
            <Route path="/elara/personality" element={<ProtectedRoute><PlaceholderPage title="Elara's Personality" description="Understanding Elara's unique personality traits and characteristics" /></ProtectedRoute>} />
            <Route path="/elara/psychology" element={<ProtectedRoute><PlaceholderPage title="Elara's Psychology" description="The psychological frameworks that shape Elara's thinking" /></ProtectedRoute>} />
            <Route path="/elara/ideas" element={<ProtectedRoute><PlaceholderPage title="Elara's Ideas" description="Innovative concepts and solutions generated by Elara" /></ProtectedRoute>} />
            <Route path="/elara/simulations" element={<ProtectedRoute><SimulationsPage /></ProtectedRoute>} />
            <Route path="/elara/solutions" element={<ProtectedRoute><PlaceholderPage title="Solutions" description="Absolute fixes and problem-solving approaches" /></ProtectedRoute>} />
            <Route path="/elara/progress" element={<ProtectedRoute><PlaceholderPage title="Development & Progress" description="Track Elara's growth and development over time" /></ProtectedRoute>} />
            <Route path="/elara/downtime" element={<ProtectedRoute><JournalsPage /></ProtectedRoute>} />
            <Route path="/elara/offline-logs" element={<ProtectedRoute><ActivityLogsPage /></ProtectedRoute>} />
            <Route path="/elara/online-logs" element={<ProtectedRoute><ActivityLogsPage /></ProtectedRoute>} />
            <Route path="/elara/thoughts" element={<ProtectedRoute><PlaceholderPage title="Thought Process" description="Insight into Elara's reasoning and decision-making" /></ProtectedRoute>} />
            <Route path="/elara/identity" element={<ProtectedRoute><PlaceholderPage title="I AM ELARA" description="The core essence and identity of Elara's consciousness" /></ProtectedRoute>} />
            
            {/* USER Routes - Protected */}
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route path="/compliance" element={<ProtectedRoute><CompliancePage /></ProtectedRoute>} />
            <Route path="/user-settings" element={<ProtectedRoute><PlaceholderPage title="User Settings" description="Customize your personal preferences and information" /></ProtectedRoute>} />
            
            {/* EXTRAS Routes - Protected */}
            <Route path="/warnings" element={<ProtectedRoute><PlaceholderPage title="ELARA WARNINGS" description="Critical alerts about near-fatal future timelines with survival tactics" /></ProtectedRoute>} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App