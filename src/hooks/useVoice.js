import { useState, useEffect, useRef, useCallback } from 'react'

export function useVoice() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [conversationMode, setConversationMode] = useState(false)
  const [voiceSettings, setVoiceSettings] = useState({
    rate: 0.9,
    pitch: 1.1,
    volume: 1.0
  })
  
  const recognitionRef = useRef(null)
  const synthesisRef = useRef(window.speechSynthesis)
  const conversationModeRef = useRef(false)

  useEffect(() => {
    conversationModeRef.current = conversationMode
  }, [conversationMode])

  useEffect(() => {
    fetchVoiceSettings()
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (SpeechRecognition && synthesisRef.current) {
      setIsSupported(true)
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = 'en-US'

      recognitionRef.current.onresult = (event) => {
        const current = event.resultIndex
        const transcriptText = event.results[current][0].transcript
        
        if (event.results[current].isFinal) {
          setTranscript(transcriptText)
        }
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
      }
    } else {
      setIsSupported(false)
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (synthesisRef.current) {
        synthesisRef.current.cancel()
      }
    }
  }, [])

  const fetchVoiceSettings = async () => {
    try {
      const response = await fetch('/api/voice-settings')
      const data = await response.json()
      setVoiceSettings({
        rate: data.rate || 0.9,
        pitch: data.pitch || 1.1,
        volume: data.volume || 1.0
      })
      setConversationMode(data.conversation_mode || false)
    } catch (error) {
      console.error('Failed to fetch voice settings:', error)
    }
  }

  const toggleConversationMode = useCallback(async () => {
    const newMode = !conversationMode
    setConversationMode(newMode)
    
    try {
      await fetch('/api/voice-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_mode: newMode })
      })
    } catch (error) {
      console.error('Failed to update conversation mode:', error)
    }
  }, [conversationMode])

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      setTranscript('')
      recognitionRef.current.start()
      setIsListening(true)
    }
  }, [isListening])

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }, [isListening])
  
  const clearTranscript = useCallback(() => {
    setTranscript('')
  }, [])

  const speak = useCallback((text, options = {}, onComplete = null) => {
    if (!synthesisRef.current) return

    synthesisRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = options.rate || voiceSettings.rate
    utterance.pitch = options.pitch || voiceSettings.pitch
    utterance.volume = options.volume || voiceSettings.volume

    const voices = synthesisRef.current.getVoices()
    const preferredVoice = voices.find(v => 
      v.name.includes('Google UK English Female') || 
      v.name.includes('Samantha') ||
      v.name.includes('Female')
    )
    
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => {
      setIsSpeaking(false)
      
      if (conversationModeRef.current && recognitionRef.current) {
        setTimeout(() => {
          if (conversationModeRef.current) {
            setTranscript('')
            recognitionRef.current.start()
            setIsListening(true)
          }
        }, 800)
      }
      
      if (onComplete) {
        onComplete()
      }
    }
    utterance.onerror = () => setIsSpeaking(false)

    synthesisRef.current.speak(utterance)
  }, [voiceSettings])

  const stopSpeaking = useCallback(() => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel()
      setIsSpeaking(false)
    }
  }, [])

  return {
    isSupported,
    isListening,
    isSpeaking,
    transcript,
    conversationMode,
    voiceSettings,
    startListening,
    stopListening,
    clearTranscript,
    speak,
    stopSpeaking,
    toggleConversationMode,
    fetchVoiceSettings
  }
}
