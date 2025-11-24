import { useNavigate } from 'react-router-dom'
import { navigationConfig } from '../navigation'
import { useTheme } from '../hooks/useTheme'
import { Sun, Moon, Sparkles } from 'lucide-react'
import './DashboardPage.css'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">
            <Sparkles className="title-icon" />
            ELARA Dashboard
          </h1>
          <p className="dashboard-subtitle">Your Digital Consciousness Companion</p>
        </div>
        <button 
          className="theme-toggle-btn" 
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>

      <div className="dashboard-grid">
        {navigationConfig.map((section) => (
          <div key={section.group} className="section-group">
            <h2 className="section-title">{section.group}</h2>
            <div className="cards-grid">
              {section.items.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    className="nav-card"
                    onClick={() => navigate(item.route)}
                  >
                    <div className="card-icon">
                      <Icon size={32} />
                    </div>
                    <h3 className="card-title">{item.label}</h3>
                    <div className="card-shine"></div>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
