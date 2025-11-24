import { useState, useEffect, useRef } from 'react'
import { Brain, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'
import './SimulationsPage2D.css'

export function SimulationsPage2D({ simulations }) {
  const canvasRef = useRef(null)
  const [animationFrame, setAnimationFrame] = useState(0)
  const [hoveredNode, setHoveredNode] = useState(null)
  const [selectedNode, setSelectedNode] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const nodePositions = useRef([])

  useEffect(() => {
    if (!canvasRef.current || simulations.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const animate = () => {
      ctx.save()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      ctx.translate(offset.x, offset.y)
      ctx.scale(zoom, zoom)
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)'
      ctx.fillRect(-offset.x / zoom, -offset.y / zoom, canvas.width / zoom, canvas.height / zoom)

      ctx.strokeStyle = 'rgba(139, 92, 246, 0.1)'
      ctx.lineWidth = 1 / zoom
      const gridSize = 50
      for (let i = Math.floor(-offset.x / zoom / gridSize) * gridSize; i < (canvas.width - offset.x) / zoom; i += gridSize) {
        ctx.beginPath()
        ctx.moveTo(i, -offset.y / zoom)
        ctx.lineTo(i, (canvas.height - offset.y) / zoom)
        ctx.stroke()
      }
      for (let i = Math.floor(-offset.y / zoom / gridSize) * gridSize; i < (canvas.height - offset.y) / zoom; i += gridSize) {
        ctx.beginPath()
        ctx.moveTo(-offset.x / zoom, i)
        ctx.lineTo((canvas.width - offset.x) / zoom, i)
        ctx.stroke()
      }

      const centerX = canvas.width / 2 / zoom - offset.x / zoom
      const centerY = canvas.height / 2 / zoom - offset.y / zoom
      const radius = Math.min(canvas.width, canvas.height) / 3 / zoom

      nodePositions.current = []

      simulations.forEach((sim, index) => {
        const angle = (index / simulations.length) * Math.PI * 2 + animationFrame * 0.005
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius

        nodePositions.current.push({ x, y, sim, index })

        const hue = (index * 60) % 360
        const isHovered = hoveredNode === index
        const isSelected = selectedNode === index

        ctx.strokeStyle = `rgba(139, 92, 246, 0.2)`
        ctx.lineWidth = (isSelected ? 3 : 1) / zoom
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.lineTo(x, y)
        ctx.stroke()

        const nodeRadius = isHovered || isSelected ? 20 : 15
        ctx.fillStyle = isSelected ? `hsla(${hue}, 80%, 70%, 0.9)` : `hsla(${hue}, 70%, 60%, 0.7)`
        ctx.beginPath()
        ctx.arc(x, y, nodeRadius, 0, Math.PI * 2)
        ctx.fill()

        if (isHovered || isSelected) {
          ctx.strokeStyle = `hsla(${hue}, 80%, 70%, 0.8)`
          ctx.lineWidth = 2 / zoom
          ctx.stroke()
        }

        const successRadius = nodeRadius + (sim.success_rate * 20)
        ctx.strokeStyle = `hsla(${hue}, 70%, 60%, 0.3)`
        ctx.lineWidth = 2 / zoom
        ctx.beginPath()
        ctx.arc(x, y, successRadius, 0, Math.PI * 2)
        ctx.stroke()
      })

      ctx.fillStyle = selectedNode !== null ? 'rgba(236, 72, 153, 0.9)' : 'rgba(139, 92, 246, 0.8)'
      ctx.beginPath()
      ctx.arc(centerX, centerY, 20, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.font = `bold ${12 / zoom}px Arial`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('ELARA', centerX, centerY)

      ctx.restore()
      setAnimationFrame(af => af + 1)
    }

    const interval = setInterval(animate, 50)
    return () => clearInterval(interval)
  }, [simulations, animationFrame, zoom, offset, hoveredNode, selectedNode])

  const handleMouseMove = (e) => {
    if (!canvasRef.current) return
    
    if (isDragging) {
      const deltaX = e.clientX - dragStart.x
      const deltaY = e.clientY - dragStart.y
      setOffset(prev => ({ x: prev.x + deltaX, y: prev.y + deltaY }))
      setDragStart({ x: e.clientX, y: e.clientY })
      return
    }

    const rect = canvasRef.current.getBoundingClientRect()
    const mouseX = (e.clientX - rect.left - offset.x) / zoom
    const mouseY = (e.clientY - rect.top - offset.y) / zoom

    let found = null
    nodePositions.current.forEach(({ x, y, index }, i) => {
      const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2)
      if (distance < 20) {
        found = index
      }
    })

    setHoveredNode(found)
  }

  const handleMouseDown = (e) => {
    setIsDragging(true)
    setDragStart({ x: e.clientX, y: e.clientY })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleClick = (e) => {
    if (hoveredNode !== null) {
      setSelectedNode(selectedNode === hoveredNode ? null : hoveredNode)
    }
  }

  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3))
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.5))
  const handleResetView = () => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
    setSelectedNode(null)
  }

  const hoveredSim = hoveredNode !== null ? simulations[hoveredNode] : null
  const selectedSim = selectedNode !== null ? simulations[selectedNode] : null

  return (
    <div className="simulations-2d">
      <div className="simulation-controls">
        <button onClick={handleZoomIn} className="zoom-btn" title="Zoom In">
          <ZoomIn size={18} />
        </button>
        <button onClick={handleZoomOut} className="zoom-btn" title="Zoom Out">
          <ZoomOut size={18} />
        </button>
        <button onClick={handleResetView} className="zoom-btn" title="Reset View">
          <Maximize2 size={18} />
        </button>
        <span className="zoom-level">Zoom: {Math.round(zoom * 100)}%</span>
      </div>

      <div className="canvas-container">
        <canvas 
          ref={canvasRef} 
          className="simulation-canvas"
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onClick={handleClick}
          style={{ cursor: isDragging ? 'grabbing' : hoveredNode !== null ? 'pointer' : 'grab' }}
        />
        
        {hoveredSim && !isDragging && (
          <div className="simulation-tooltip" style={{
            position: 'absolute',
            pointerEvents: 'none',
            zIndex: 1000
          }}>
            <h4>{hoveredSim.hypothesis}</h4>
            <p className="tooltip-status">
              Status: <span className={hoveredSim.status}>{hoveredSim.status}</span>
            </p>
            <p className="tooltip-success">
              Success Rate: {(hoveredSim.success_rate * 100).toFixed(1)}%
            </p>
          </div>
        )}
      </div>

      {selectedSim && (
        <div className="simulation-details">
          <div className="details-header">
            <Brain size={20} />
            <h3>Simulation Details</h3>
            <button onClick={() => setSelectedNode(null)} className="close-btn">✕</button>
          </div>
          <div className="details-content">
            <div className="detail-item">
              <strong>Hypothesis:</strong>
              <p>{selectedSim.hypothesis}</p>
            </div>
            <div className="detail-item">
              <strong>Status:</strong>
              <span className={`status-badge ${selectedSim.status}`}>{selectedSim.status}</span>
            </div>
            <div className="detail-item">
              <strong>Success Rate:</strong>
              <div className="success-bar">
                <div 
                  className="success-fill" 
                  style={{ width: `${selectedSim.success_rate * 100}%` }}
                />
                <span>{(selectedSim.success_rate * 100).toFixed(1)}%</span>
              </div>
            </div>
            <div className="detail-item">
              <strong>Created:</strong>
              <p>{new Date(selectedSim.created_at).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      <div className="simulation-legend">
        <p>🖱️ <strong>Drag</strong> to pan • <strong>Click</strong> nodes for details</p>
        <p>⭕ Circle size = Success Rate</p>
      </div>
    </div>
  )
}
