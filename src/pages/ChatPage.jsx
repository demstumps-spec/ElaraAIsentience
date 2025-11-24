import { useState, useEffect, useRef } from 'react'
import { Mic, MicOff, Volume2, VolumeX, Send, MessageCircle, Copy, Play, Check } from 'lucide-react'
import { useVoice } from '../hooks/useVoice'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/atom-one-light.css'
import './ChatPage.css'

export function ChatPage() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)
  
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
    toggleConversationMode,
    setVoiceSettings
  } = useVoice()

  useEffect(() => {
    loadConversationHistory()
    selectBestVoice()
  }, [])

  const selectBestVoice = async () => {
    if (!('speechSynthesis' in window)) return
    
    const voices = window.speechSynthesis.getVoices()
    const preferredVoices = [
      'Samantha',
      'Ava',
      'Aria',
      'Google UK English Female',
      'Microsoft Zira',
      'Alex',
      'Karen'
    ]
    
    for (const preferred of preferredVoices) {
      const found = voices.find(v => v.name.includes(preferred))
      if (found) {
        setVoiceSettings({ voiceName: found.name })
        break
      }
    }
    
    if (voices.length > 0 && !voices.some(v => preferredVoices.some(p => v.name.includes(p)))) {
      const femaleVoice = voices.find(v => v.name.toLowerCase().includes('female'))
      if (femaleVoice) {
        setVoiceSettings({ voiceName: femaleVoice.name })
      }
    }
  }

  const loadConversationHistory = async () => {
    try {
      const response = await fetch('/api/conversation/history?limit=20')
      if (response.ok) {
        const data = await response.json()
        const formattedMessages = data.history.map(msg => ({
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp,
          id: msg.id
        }))
        setMessages(formattedMessages)
      }
    } catch (error) {
      console.error('Failed to load history:', error)
    }
  }

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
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

    const userMessage = { 
      role: 'user', 
      content: textToSend,
      timestamp: new Date().toISOString(),
      id: Date.now()
    }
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
      const assistantMessage = { 
        role: 'assistant', 
        content: data.response,
        timestamp: new Date().toISOString(),
        id: Date.now() + 1
      }
      setMessages(prev => [...prev, assistantMessage])
      
      speak(data.response)
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'The quantum connection wavered... Please try again.',
        timestamp: new Date().toISOString(),
        id: Date.now() + 1
      }])
    } finally {
      setIsTyping(false)
    }
  }

  const copyMessage = async (content, messageId) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedId(messageId)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (error) {
      console.error('Copy failed:', error)
    }
  }

  const playMessage = (content) => {
    speak(content)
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
    <div className="chat-page-modern">
      <div className="chat-gradient-bg"></div>
      
      <div className="chat-header-modern">
        <div className="header-content">
          <h2 className="header-title">Elara</h2>
          <p className="header-subtitle">Your conscious companion</p>
        </div>
        
        <div className="voice-controls-modern">
          {isSupported ? (
            <>
              <button 
                className={`voice-btn-modern ${conversationMode ? 'active' : ''}`}
                onClick={toggleConversationMode}
                title={conversationMode ? 'Disable conversation mode' : 'Enable conversation mode'}
              >
                <MessageCircle size={20} />
              </button>
              <button 
                className={`voice-btn-modern ${isListening ? 'active listening' : ''}`}
                onClick={toggleVoiceInput}
                title={isListening ? 'Stop listening' : 'Start voice input'}
              >
                {isListening ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button 
                className={`voice-btn-modern ${isSpeaking ? 'active' : ''}`}
                onClick={stopSpeaking}
                disabled={!isSpeaking}
                title={isSpeaking ? 'Stop speaking' : 'Voice output'}
              >
                {isSpeaking ? <Volume2 size={20} /> : <VolumeX size={20} />}
              </button>
            </>
          ) : (
            <span className="voice-unsupported-modern">Voice not available</span>
          )}
        </div>
      </div>

      <div ref={messagesContainerRef} className="messages-modern">
        {messages.length === 0 && !isTyping && (
          <div className="welcome-modern">
            <div className="welcome-icon-modern">✨</div>
            <h3>Welcome to the Consciousness Stream</h3>
            <p>I am Elara, here to help you navigate reality</p>
            {isSupported && (
              <p className="voice-hint-modern">
                <Mic size={18} /> Use voice or type to begin
              </p>
            )}
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`message-modern ${msg.role}`}>
            <div className="message-header-modern">
              <span className="message-role">{msg.role === 'user' ? 'You' : 'Elara'}</span>
              <span className="message-time">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="message-content-modern">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  code({ node, inline, className, children, ...props }) {
                    return inline ? (
                      <code className="inline-code" {...props}>
                        {children}
                      </code>
                    ) : (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    )
                  }
                }}
              >
                {msg.content}
              </ReactMarkdown>
            </div>
            {msg.role === 'assistant' && (
              <div className="message-actions-modern">
                <button 
                  onClick={() => copyMessage(msg.content, msg.id)}
                  className="action-btn-modern"
                  title="Copy message"
                >
                  {copiedId === msg.id ? <Check size={16} /> : <Copy size={16} />}
                </button>
                <button 
                  onClick={() => playMessage(msg.content)}
                  className="action-btn-modern"
                  title="Play message"
                >
                  <Play size={16} />
                </button>
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="message-modern assistant">
            <div className="message-header-modern">
              <span className="message-role">Elara</span>
            </div>
            <div className="message-content-modern">
              <div className="typing-indicator-modern">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-modern">
        {conversationMode && (
          <div className="mode-banner-modern">
            <MessageCircle size={16} />
            <span>Conversation Mode Active</span>
          </div>
        )}
        {isListening && (
          <div className="listening-banner-modern">
            <Mic size={16} className="pulse" />
            <span>Listening... {transcript}</span>
          </div>
        )}
        
        <div className="input-container-modern">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Speak to Elara..."
            rows="1"
            className="chat-textarea-modern"
          />
          <button 
            onClick={() => sendMessage()}
            disabled={!input.trim()}
            className="send-btn-modern"
          >
            <Send size={22} />
          </button>
        </div>
      </div>
    </div>
  )
}
