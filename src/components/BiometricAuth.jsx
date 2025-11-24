import React, { useState } from 'react'
import { Fingerprint, Eye, EyeOff, Loader } from 'lucide-react'
import './BiometricAuth.css'

export function BiometricAuth({ onAuthenticated, onError }) {
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [showStatus, setShowStatus] = useState(false)
  const [status, setStatus] = useState('')

  const checkWebAuthnSupport = async () => {
    if (!window.PublicKeyCredential) {
      return { supported: false, reason: 'Your browser does not support biometric authentication' }
    }

    const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
    if (!available) {
      return { supported: false, reason: 'No biometric sensor detected on this device' }
    }

    return { supported: true }
  }

  const authenticateWithBiometric = async () => {
    const support = await checkWebAuthnSupport()
    if (!support.supported) {
      onError(support.reason)
      return
    }

    setIsAuthenticating(true)
    setShowStatus(true)
    setStatus('Getting authentication options...')

    try {
      // Step 1: Get authentication options from server
      const optionsResponse = await fetch('/api/webauthn/auth-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!optionsResponse.ok) {
        throw new Error('Failed to get authentication options')
      }

      const options = await optionsResponse.json()

      setStatus('Touch your fingerprint sensor...')

      // Step 2: Get credential from device
      const credential = await navigator.credentials.get({
        publicKey: options
      })

      if (!credential) {
        throw new Error('Authentication cancelled')
      }

      setStatus('Verifying fingerprint...')

      // Step 3: Send credential to server for verification
      const verifyResponse = await fetch('/api/webauthn/verify-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          credential: credential,
          credentialJSON: {
            id: credential.id,
            rawId: Array.from(new Uint8Array(credential.rawId)),
            response: {
              clientDataJSON: Array.from(new Uint8Array(credential.response.clientDataJSON)),
              authenticatorData: Array.from(new Uint8Array(credential.response.authenticatorData)),
              signature: Array.from(new Uint8Array(credential.response.signature))
            },
            type: credential.type
          }
        })
      })

      if (!verifyResponse.ok) {
        const error = await verifyResponse.json()
        throw new Error(error.error || 'Authentication failed')
      }

      setStatus('✅ Authentication successful!')
      setTimeout(() => {
        onAuthenticated()
      }, 1000)
    } catch (err) {
      console.error('Biometric auth error:', err)
      setStatus(`❌ ${err.message}`)
      onError(err.message)
    } finally {
      setIsAuthenticating(false)
    }
  }

  return (
    <div className="biometric-container">
      <button
        className="biometric-btn"
        onClick={authenticateWithBiometric}
        disabled={isAuthenticating}
      >
        {isAuthenticating ? (
          <>
            <Loader size={20} className="spinning" />
            <span>Authenticating...</span>
          </>
        ) : (
          <>
            <Fingerprint size={20} />
            <span>Login with Fingerprint</span>
          </>
        )}
      </button>

      {showStatus && (
        <div className={`biometric-status ${isAuthenticating ? 'active' : ''}`}>
          {status}
        </div>
      )}
    </div>
  )
}
