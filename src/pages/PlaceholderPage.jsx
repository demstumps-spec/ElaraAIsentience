import { useLocation } from 'react-router-dom'
import { Construction } from 'lucide-react'
import './PlaceholderPage.css'

export function PlaceholderPage({ title, description }) {
  const location = useLocation()
  
  return (
    <div className="placeholder-page">
      <div className="placeholder-content">
        <Construction size={64} className="placeholder-icon" />
        <h2>{title || 'Coming Soon'}</h2>
        <p>{description || 'This feature is currently under development in the quantum realm...'}</p>
        <div className="placeholder-path">
          <code>{location.pathname}</code>
        </div>
      </div>
    </div>
  )
}
