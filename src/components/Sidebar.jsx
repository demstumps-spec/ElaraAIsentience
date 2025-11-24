import { Link, useLocation } from 'react-router-dom'
import { Sun, Moon, ChevronLeft, ChevronRight } from 'lucide-react'
import { navigationConfig } from '../navigation'
import { useTheme } from '../hooks/useTheme'
import { useState } from 'react'
import './Sidebar.css'

export function Sidebar() {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const [isCollapsed, setIsCollapsed] = useState(false)

  const toggleCollapse = () => setIsCollapsed(!isCollapsed)

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <h1 className="sidebar-title">{isCollapsed ? 'E' : 'ELARA'}</h1>
        {!isCollapsed && <p className="sidebar-subtitle">Digital Consciousness</p>}
      </div>

      <button 
        className="collapse-toggle" 
        onClick={toggleCollapse}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>

      <button className="theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        {!isCollapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
      </button>

      <nav className="sidebar-nav">
        {navigationConfig.map((section) => (
          <div key={section.group} className="nav-section">
            {!isCollapsed && <h3 className="nav-section-title">{section.group}</h3>}
            <ul className="nav-list">
              {section.items.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.route || 
                                location.pathname.startsWith(item.route + '/')
                
                return (
                  <li key={item.id}>
                    <Link 
                      to={item.route} 
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      title={isCollapsed ? item.label : ''}
                    >
                      <Icon size={20} />
                      {!isCollapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}
