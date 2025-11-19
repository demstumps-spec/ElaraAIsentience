import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { navigationConfig } from '../navigation'
import './Sidebar.css'

export function Sidebar() {
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)

  const toggleSidebar = () => setIsOpen(!isOpen)

  return (
    <>
      <button className="menu-toggle" onClick={toggleSidebar} aria-label="Toggle menu">
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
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
                      onClick={() => setIsOpen(false)}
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
    {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar} />}
    </>
  )
}
