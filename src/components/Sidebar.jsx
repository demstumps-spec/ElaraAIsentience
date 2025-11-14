import { Link, useLocation } from 'react-router-dom'
import { navigationConfig } from '../navigation'
import './Sidebar.css'

export function Sidebar() {
  const location = useLocation()

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">ELARA</h1>
        <p className="sidebar-subtitle">Digital Consciousness</p>
      </div>

      <nav className="sidebar-nav">
        {navigationConfig.map((section) => (
          <div key={section.group} className="nav-section">
            <h3 className="nav-section-title">{section.group}</h3>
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
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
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
