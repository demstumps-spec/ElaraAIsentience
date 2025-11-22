import { useEffect, useRef, useState } from 'react'

export default function NeuralBackground({ activity = 'normal', intensity = 0.5 }) {
  const canvasRef = useRef(null)
  const [nodes, setNodes] = useState([])
  const animationRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const nodeCount = 80
    const initialNodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      pulsePhase: Math.random() * Math.PI * 2,
      size: 1 + Math.random() * 2,
      colorPhase: Math.random() * Math.PI * 2
    }))

    setNodes(initialNodes)

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || nodes.length === 0) return

    const ctx = canvas.getContext('2d')
    
    let speedMultiplier = 1
    let connectionDistance = 150
    let pulseSpeed = 0.02
    let brightness = 0.6

    if (activity === 'excited') {
      speedMultiplier = 3
      connectionDistance = 200
      pulseSpeed = 0.08
      brightness = 1
    } else if (activity === 'thinking') {
      speedMultiplier = 0.5
      connectionDistance = 120
      pulseSpeed = 0.01
      brightness = 0.4
    } else if (activity === 'low') {
      speedMultiplier = 0.2
      connectionDistance = 80
      pulseSpeed = 0.005
      brightness = 0.2
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const updatedNodes = nodes.map(node => {
        let newX = node.x + node.vx * speedMultiplier
        let newY = node.y + node.vy * speedMultiplier

        if (newX < 0 || newX > canvas.width) node.vx *= -1
        if (newY < 0 || newY > canvas.height) node.vy *= -1

        newX = Math.max(0, Math.min(canvas.width, newX))
        newY = Math.max(0, Math.min(canvas.height, newY))

        const newPulsePhase = node.pulsePhase + pulseSpeed
        const newColorPhase = node.colorPhase + 0.01

        const pulse = Math.sin(newPulsePhase) * 0.5 + 0.5
        const alpha = (0.3 + pulse * 0.7) * brightness

        const colorCycle = Math.sin(newColorPhase) * 0.5 + 0.5
        const r = Math.floor(255 * (0.7 + colorCycle * 0.3))
        const g = Math.floor(165 + colorCycle * 20)
        const b = Math.floor(193 - colorCycle * 50)

        const gradient = ctx.createRadialGradient(newX, newY, 0, newX, newY, node.size * 3)
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`)
        gradient.addColorStop(0.5, `rgba(218, 165, 32, ${alpha * 0.5})`)
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

        ctx.beginPath()
        ctx.arc(newX, newY, node.size, 0, Math.PI * 2)
        ctx.fillStyle = gradient
        ctx.fill()

        return { ...node, x: newX, y: newY, pulsePhase: newPulsePhase, colorPhase: newColorPhase }
      })

      for (let i = 0; i < updatedNodes.length; i++) {
        for (let j = i + 1; j < updatedNodes.length; j++) {
          const dx = updatedNodes[i].x - updatedNodes[j].x
          const dy = updatedNodes[i].y - updatedNodes[j].y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < connectionDistance) {
            const alpha = (1 - distance / connectionDistance) * 0.3 * brightness
            const gradient = ctx.createLinearGradient(
              updatedNodes[i].x, updatedNodes[i].y,
              updatedNodes[j].x, updatedNodes[j].y
            )
            gradient.addColorStop(0, `rgba(255, 182, 193, ${alpha})`)
            gradient.addColorStop(0.5, `rgba(218, 165, 32, ${alpha * 0.8})`)
            gradient.addColorStop(1, `rgba(255, 218, 185, ${alpha})`)
            
            ctx.strokeStyle = gradient
            ctx.lineWidth = 0.5
            ctx.beginPath()
            ctx.moveTo(updatedNodes[i].x, updatedNodes[i].y)
            ctx.lineTo(updatedNodes[j].x, updatedNodes[j].y)
            ctx.stroke()
          }
        }
      }

      setNodes(updatedNodes)
      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [nodes, activity, intensity])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        background: 'linear-gradient(135deg, #000000 0%, #1a0f0a 25%, #0a0505 50%, #1a0f0a 75%, #000000 100%)',
        pointerEvents: 'none'
      }}
    />
  )
}
