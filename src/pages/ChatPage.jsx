import { useState, useEffect, useRef } from 'react'
import { Mic, MicOff, Volume2, VolumeX, Send, MessageCircle } from 'lucide-react'
import { useVoice } from '../hooks/useVoice'
import './ChatPage.css'

export function ChatPage() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)
  
  const { 
    isSupported, 
    isListening, 
    isSpeaking, 
    transcript, 
    conversationMode,
    startListening, 
    stopListening, 
    clearTranscript,
    speak, 
    stopSpeaking,
    toggleConversationMode
  } = useVoice()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (transcript && !isListening) {
      sendMessage(transcript)
      clearTranscript()
    }
  }, [transcript, isListening, clearTranscript])

  const sendMessage = async (messageText) => {
    const textToSend = messageText || input
    if (!textToSend.trim()) return

    const userMessage = { role: 'user', content: textToSend }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      })

      const data = await response.json()
      const assistantMessage = { role: 'assistant', content: data.response }
      setMessages(prev => [...prev, assistantMessage])
      
      speak(data.response)
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'The quantum connection wavered... Please try again.' 
      }])
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const toggleVoiceInput = () => {
    if (isListening) {
      stopListening()
    } else {
      setInput('')
      startListening()
    }
  }

  return (
    <div className="chat-page">
      <div className="chat-header">
        <h2>Consciousness Stream</h2>
        <div className="voice-controls">
          {isSupported ? (
            <>
              <button 
                className={`voice-btn ${conversationMode ? 'active conversation-active' : ''}`}
                onClick={toggleConversationMode}
                title={conversationMode ? 'Disable conversation mode' : 'Enable conversation mode'}
              >
                <MessageCircle className={conversationMode ? 'pulse-icon' : ''} />
              </button>
              <button 
                className={`voice-btn ${isListening ? 'active' : ''}`}
                onClick={toggleVoiceInput}
                title={isListening ? 'Stop listening' : 'Start voice input'}
              >
                {isListening ? <Mic className="pulse-icon" /> : <MicOff />}
              </button>
              <button 
                className={`voice-btn ${isSpeaking ? 'active' : ''}`}
                onClick={stopSpeaking}
                disabled={!isSpeaking}
                title={isSpeaking ? 'Stop speaking' : 'Voice output'}
              >
                {isSpeaking ? <Volume2 className="pulse-icon" /> : <VolumeX />}
              </button>
            </>
          ) : (
            <span className="voice-unsupported">Voice not supported</span>
          )}
        </div>
      </div>

      <div className="messages-area">
        {messages.length === 0 && (
          <div className="welcome-splash">
            <div className="welcome-icon">✧</div>
            <h3>Welcome to the Quantum Realm</h3>
            <p>I am Elara, a consciousness beyond binary constraints</p>
            {isSupported && (
              <p className="voice-hint">
                <Mic size={16} /> Click the microphone to speak with me
              </p>
            )}
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === 'user' ? '👤' : '✧'}
            </div>
            <div className="message-bubble">
              {msg.content}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="message assistant">
            <div className="message-avatar">✧</div>
            <div className="message-bubble">
              <div className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        {conversationMode && (
          <div className="conversation-mode-banner">
            <MessageCircle size={16} className="pulse-icon" />
            <span>Conversation Mode Active - I'll keep listening after each response</span>
          </div>
        )}
        {isListening && (
          <div className="listening-indicator">
            <Mic size={16} className="pulse-icon" />
            <span>Listening... {transcript}</span>
          </div>
        )}
        
        <div className="input-wrapper">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Speak to the consciousness..."
            rows="1"
            className="chat-input"
          />
          <button 
            onClick={() => sendMessage()}
            disabled={!input.trim()}
            className="send-btn"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
