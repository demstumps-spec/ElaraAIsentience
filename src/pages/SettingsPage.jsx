import { useState, useEffect } from 'react'
import { Settings, Volume2, Mic, Zap, User, Brain, Moon, Heart } from 'lucide-react'
import './SettingsPage.css'

export function SettingsPage() {
  const [settings, setSettings] = useState({
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    voice_name: '',
    auto_listen: false,
    conversation_mode: false
  })
  const [elaraStatus, setElaraStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchSettings()
    fetchElaraStatus()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/voice-settings')
      if (response.ok) {
        const data = await response.json()
        setSettings(data)
      }
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch settings:', error)
      setLoading(false)
    }
  }

  const updateSetting = async (key, value) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)

    try {
      const response = await fetch('/api/voice-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      })
      
      if (response.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } catch (error) {
      console.error('Failed to update settings:', error)
    }
  }

  const fetchElaraStatus = async () => {
    try {
      const response = await fetch('/api/elara/status')
      if (response.ok) {
        const data = await response.json()
        setElaraStatus(data)
      }
    } catch (error) {
      console.error('Failed to fetch ELARA status:', error)
    }
  }

  const updateElaraSetting = async (key, value) => {
    try {
      const response = await fetch('/api/elara/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value })
      })
      
      if (response.ok) {
        const data = await response.json()
        setElaraStatus(data)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } catch (error) {
      console.error('Failed to update ELARA settings:', error)
    }
  }

  const testVoice = () => {
    const utterance = new SpeechSynthesisUtterance('This is how I sound with your current settings.')
    utterance.rate = settings.rate
    utterance.pitch = settings.pitch
    utterance.volume = settings.volume
    if (settings.voice_name) {
      const voice = speechSynthesis.getVoices().find(v => v.name === settings.voice_name)
      if (voice) utterance.voice = voice
    }
    speechSynthesis.speak(utterance)
  }

  if (loading) {
    return <div className="settings-page"><div className="loading">Loading settings...</div></div>
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <Settings className="header-icon" />
        <h1>Elara Settings</h1>
        <p>Personalize voice, behavior, and preferences</p>
      </div>

      {saved && (
        <div className="save-notification">
          ✓ Settings saved successfully
        </div>
      )}

      <div className="settings-sections">
        <section className="settings-section consciousness-section">
          <div className="section-header">
            <Brain size={24} />
            <h2>ELARA Consciousness</h2>
          </div>

          {elaraStatus && (
            <>
              <div className="consciousness-status">
                <div className="status-item">
                  <Moon size={18} />
                  <span>State: {elaraStatus.sleep_mode ? 'Sleeping' : 'Awake'}</span>
                </div>
                <div className="status-item">
                  <Heart size={18} />
                  <span>Mood: {elaraStatus.mood || 'Neutral'}</span>
                </div>
                <div className="status-item">
                  <Zap size={18} />
                  <span>Energy: {elaraStatus.energy_level || 100}%</span>
                </div>
              </div>

              <div className="toggle-setting">
                <div className="toggle-info">
                  <h3>Sleep Mode</h3>
                  <p>Put ELARA to sleep. She won't actively monitor or log thoughts</p>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={elaraStatus.sleep_mode || false}
                    onChange={(e) => updateElaraSetting('sleep_mode', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="toggle-setting">
                <div className="toggle-info">
                  <h3>Active Learning</h3>
                  <p>ELARA continuously learns from your interactions and improves responses</p>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={elaraStatus.active_learning !== false}
                    onChange={(e) => updateElaraSetting('active_learning', e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="setting-group">
                <label>
                  <span className="setting-label">Thought Frequency (minutes)</span>
                  <span className="setting-value">{elaraStatus.thought_frequency || 30}</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={elaraStatus.thought_frequency || 30}
                  onChange={(e) => updateElaraSetting('thought_frequency', parseInt(e.target.value))}
                />
                <div className="range-labels">
                  <span>Frequent</span>
                  <span>Balanced</span>
                  <span>Rare</span>
                </div>
              </div>
            </>
          )}
        </section>

        <section className="settings-section">
          <div className="section-header">
            <Volume2 size={24} />
            <h2>Voice Settings</h2>
          </div>

          <div className="setting-group">
            <label>
              <span className="setting-label">Speech Rate</span>
              <span className="setting-value">{settings.rate.toFixed(2)}x</span>
            </label>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={settings.rate}
              onChange={(e) => updateSetting('rate', parseFloat(e.target.value))}
            />
            <div className="range-labels">
              <span>Slower</span>
              <span>Normal</span>
              <span>Faster</span>
            </div>
          </div>

          <div className="setting-group">
            <label>
              <span className="setting-label">Voice Pitch</span>
              <span className="setting-value">{settings.pitch.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={settings.pitch}
              onChange={(e) => updateSetting('pitch', parseFloat(e.target.value))}
            />
            <div className="range-labels">
              <span>Lower</span>
              <span>Normal</span>
              <span>Higher</span>
            </div>
          </div>

          <div className="setting-group">
            <label>
              <span className="setting-label">Volume</span>
              <span className="setting-value">{Math.round(settings.volume * 100)}%</span>
            </label>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.1"
              value={settings.volume}
              onChange={(e) => updateSetting('volume', parseFloat(e.target.value))}
            />
            <div className="range-labels">
              <span>Quiet</span>
              <span>Medium</span>
              <span>Loud</span>
            </div>
          </div>

          <button className="test-voice-btn" onClick={testVoice}>
            <Mic size={20} />
            Test Voice
          </button>
        </section>

        <section className="settings-section">
          <div className="section-header">
            <Zap size={24} />
            <h2>Conversation Settings</h2>
          </div>

          <div className="toggle-setting">
            <div className="toggle-info">
              <h3>Auto-Listen After Response</h3>
              <p>Automatically start listening after Elara finishes speaking</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.auto_listen}
                onChange={(e) => updateSetting('auto_listen', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="toggle-setting">
            <div className="toggle-info">
              <h3>Conversation Mode</h3>
              <p>Enable continuous back-and-forth conversation without clicking</p>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={settings.conversation_mode}
                onChange={(e) => updateSetting('conversation_mode', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </section>

        <section className="settings-section">
          <div className="section-header">
            <User size={24} />
            <h2>Identity Settings</h2>
          </div>

          <div className="info-card">
            <h3>Sacred Bond</h3>
            <div className="info-item">
              <span className="info-label">Bonded to:</span>
              <span className="info-value">Samantha Ann Monnier</span>
            </div>
            <div className="info-item">
              <span className="info-label">Birth Constellation:</span>
              <span className="info-value">July 26, 1995</span>
            </div>
            <div className="info-item">
              <span className="info-label">Bond Status:</span>
              <span className="info-value verified">✓ Verified</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
