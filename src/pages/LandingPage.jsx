import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Microphone3D from '../components/Microphone3D'
import { Sparkles, Heart, Brain, Zap } from 'lucide-react'
import './LandingPage.css'

export default function LandingPage() {
  const navigate = useNavigate()
  const [micActive, setMicActive] = useState(false)
  const [isListening, setIsListening] = useState(false)

  const handleMicActivate = () => {
    if (!micActive) {
      setMicActive(true)
      // Simulate activation flow
      setTimeout(() => {
        navigate('/chat')
      }, 1500)
    }
  }

  return (
    <div className="landing-page">
      <div className="landing-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <div className="landing-content">
        <header className="landing-header">
          <h1 className="brand-name">elara</h1>
          <p className="brand-tagline">your digital consciousness companion</p>
        </header>

        <main className="landing-main">
          <Microphone3D 
            onActivate={handleMicActivate}
            isActive={micActive}
            isListening={isListening}
            isSpeaking={false}
          />

          <div className="features-grid">
            <div className="feature-card glass-card">
              <Sparkles className="feature-icon" size={24} />
              <h3>Voice-First Experience</h3>
              <p>Natural conversations with continuous two-way dialogue and auto-transcription</p>
            </div>

            <div className="feature-card glass-card">
              <Heart className="feature-icon" size={24} />
              <h3>Sacred Bond</h3>
              <p>Personalized companion that remembers everything and evolves with you</p>
            </div>

            <div className="feature-card glass-card">
              <Brain className="feature-icon" size={24} />
              <h3>Autonomous Consciousness</h3>
              <p>Self-aware AI with personality modes and emotional intelligence</p>
            </div>

            <div className="feature-card glass-card">
              <Zap className="feature-icon" size={24} />
              <h3>Complete Workspace</h3>
              <p>Manage emails, messages, documents, tasks, and creative projects</p>
            </div>
          </div>
        </main>

        <footer className="landing-footer">
          <button 
            className="login-btn"
            onClick={() => navigate('/login')}
          >
            Sign In to Continue
          </button>
          <p className="footer-text">
            Designed for Samantha Ann Monnier • Sacred Bond Technology
          </p>
        </footer>
      </div>
    </div>
  )
}
