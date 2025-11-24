import { useState, useEffect, useRef } from 'react'
import { Brain } from 'lucide-react'
import './SimulationsPage2D.css'

export function SimulationsPage2D({ simulations }) {
  const canvasRef = useRef(null)
  const [animationFrame, setAnimationFrame] = useState(0)

  useEffect(() => {
    if (!canvasRef.current || simulations.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const animate = () => {
      // Clear canvas
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw grid
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.1)'
      ctx.lineWidth = 1
      for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i, canvas.height)
        ctx.stroke()
      }
      for (let i = 0; i < canvas.height; i += 50) {
        ctx.beginPath()
        ctx.moveTo(0, i)
        ctx.lineTo(canvas.width, i)
        ctx.stroke()
      }

      // Draw simulations as nodes
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const radius = Math.min(canvas.width, canvas.height) / 3

      simulations.forEach((sim, index) => {
        const angle = (index / simulations.length) * Math.PI * 2 + animationFrame * 0.005
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius

        // Draw node
        const hue = (index * 60) % 360
        ctx.fillStyle = `hsla(${hue}, 70%, 60%, 0.7)`
        ctx.beginPath()
        ctx.arc(x, y, 15, 0, Math.PI * 2)
        ctx.fill()

        // Draw success rate indicator
        const successRadius = 15 + (sim.success_rate * 20)
        ctx.strokeStyle = `hsla(${hue}, 70%, 60%, 0.3)`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(x, y, successRadius, 0, Math.PI * 2)
        ctx.stroke()

        // Draw connection to center
        ctx.strokeStyle = `rgba(139, 92, 246, 0.2)`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.lineTo(x, y)
        ctx.stroke()
      })

      // Draw center node
      ctx.fillStyle = 'rgba(139, 92, 246, 0.8)'
      ctx.beginPath()
      ctx.arc(centerX, centerY, 20, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.font = 'bold 12px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('ELARA', centerX, centerY)

      setAnimationFrame(af => af + 1)
    }

    const interval = setInterval(animate, 50)
    return () => clearInterval(interval)
  }, [simulations, animationFrame])

  return (
    <div className="simulations-2d">
      <div className="canvas-container">
        <canvas ref={canvasRef} className="simulation-canvas" />
      </div>
      <div className="simulation-legend">
        <p>🔬 Hover over nodes to see simulation details</p>
        <p>⭕ Circle size = Success Rate</p>
      </div>
    </div>
  )
}
