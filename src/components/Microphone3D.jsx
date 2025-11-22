import { useState } from 'react'
import { Mic } from 'lucide-react'
import './Microphone3D.css'

export default function Microphone3D({ onActivate, isActive, isListening, isSpeaking }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div className="microphone-container">
      <div 
        className={`microphone-3d ${isActive ? 'active' : ''} ${isListening ? 'listening' : ''} ${isSpeaking ? 'speaking' : ''}`}
        onClick={onActivate}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="mic-glow"></div>
        <div className="mic-shadow"></div>
        <div className="mic-body">
          <Mic className="mic-icon" size={48} strokeWidth={2} />
        </div>
        <div className="pulse-ring"></div>
        <div className="pulse-ring delay-1"></div>
        <div className="pulse-ring delay-2"></div>
      </div>
      
      {isActive && (
        <div className="mic-status">
          {isListening && <span className="status-text listening">Listening...</span>}
          {isSpeaking && <span className="status-text speaking">Elara speaking...</span>}
          {!isListening && !isSpeaking && <span className="status-text ready">Ready</span>}
        </div>
      )}
      
      {!isActive && (
        <p className="mic-hint">Click to speak with elara</p>
      )}
    </div>
  )
}
