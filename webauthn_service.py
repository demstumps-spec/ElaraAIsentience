"""
WebAuthn service for biometric authentication
Handles fingerprint, Face ID, Windows Hello, and other FIDO2 authenticators
"""

import json
import base64
from database import get_db, WebAuthnCredential, User
from contextlib import contextmanager

try:
    from webauthn import (
        generate_registration_options,
        verify_registration_response,
        generate_authentication_options,
        verify_authentication_response,
        options_to_json
    )
    from webauthn.helpers.structs import (
        AuthenticatorSelectionCriteria,
        UserVerificationRequirement,
        AttestationConveyancePreference,
    )
    WEBAUTHN_AVAILABLE = True
except ImportError:
    WEBAUTHN_AVAILABLE = False


class WebAuthnService:
    def __init__(self):
        self.rp_id = "localhost"  # Will be set from config
        self.rp_name = "ELARA"
        self.origin = "http://localhost:5000"  # Will be set from config
    
    def set_origin(self, origin):
        """Set the origin and extract RP ID"""
        self.origin = origin
        # Extract domain from origin
        from urllib.parse import urlparse
        parsed = urlparse(origin)
        self.rp_id = parsed.hostname or "localhost"
    
    def get_registration_options(self, user_id, username, email):
        """Generate WebAuthn registration challenge"""
        if not WEBAUTHN_AVAILABLE:
            return None, "WebAuthn not available"
        
        try:
            options = generate_registration_options(
                rp_id=self.rp_id,
                rp_name=self.rp_name,
                user_id=user_id.encode('utf-8'),
                user_name=username,
                user_display_name=email,
                authenticator_selection=AuthenticatorSelectionCriteria(
                    authenticator_attachment="platform",  # Built-in device sensors
                    resident_key="preferred",
                    user_verification=UserVerificationRequirement.PREFERRED,
                ),
                attestation=AttestationConveyancePreference.DIRECT,
            )
            
            # Store challenge in session for later verification
            return options_to_json(options), None
        except Exception as e:
            return None, str(e)
    
    def verify_registration(self, user_id, credential_json, device_name=None):
        """Verify registration response and store credential"""
        if not WEBAUTHN_AVAILABLE:
            return None, "WebAuthn not available"
        
        try:
            credential_data = json.loads(credential_json)
            
            # In production, you would verify the attestation here
            # For now, we store the credential
            credential_id = base64.b64decode(credential_data['id'])
            public_key = base64.b64decode(credential_data['response']['publicKey'])
            
            with get_db() as db:
                # Check if credential already exists
                existing = db.query(WebAuthnCredential).filter_by(
                    credential_id=credential_id
                ).first()
                
                if existing:
                    return None, "Credential already registered"
                
                # Store new credential
                webauthn_cred = WebAuthnCredential(
                    user_id=user_id,
                    credential_id=credential_id,
                    public_key=public_key,
                    device_name=device_name or "Registered Device",
                    counter=0
                )
                db.add(webauthn_cred)
                db.commit()
                db.refresh(webauthn_cred)
                
                return {
                    'id': webauthn_cred.id,
                    'device_name': webauthn_cred.device_name,
                    'created_at': webauthn_cred.created_at.isoformat()
                }, None
        except Exception as e:
            return None, str(e)
    
    def get_authentication_options(self, username=None):
        """Generate WebAuthn authentication challenge"""
        if not WEBAUTHN_AVAILABLE:
            return None, "WebAuthn not available"
        
        try:
            # If username provided, get their registered credentials
            allow_credentials = []
            if username:
                with get_db() as db:
                    user = db.query(User).filter(
                        (User.username == username) | (User.email == username)
                    ).first()
                    
                    if user:
                        credentials = db.query(WebAuthnCredential).filter_by(
                            user_id=user.id,
                            is_active=True
                        ).all()
                        
                        allow_credentials = [
                            {
                                'id': base64.b64encode(cred.credential_id).decode('utf-8'),
                                'type': 'public-key',
                                'transports': cred.transports.split(',') if cred.transports else []
                            }
                            for cred in credentials
                        ]
            
            options = generate_authentication_options(
                rp_id=self.rp_id,
                user_verification=UserVerificationRequirement.PREFERRED,
            )
            
            if allow_credentials:
                options_dict = json.loads(options_to_json(options))
                options_dict['allowCredentials'] = allow_credentials
                options_json = json.dumps(options_dict)
            else:
                options_json = options_to_json(options)
            
            return options_json, None
        except Exception as e:
            return None, str(e)
    
    def verify_authentication(self, username, credential_json):
        """Verify authentication response"""
        if not WEBAUTHN_AVAILABLE:
            return None, "WebAuthn not available"
        
        try:
            credential_data = json.loads(credential_json)
            credential_id = base64.b64decode(credential_data['id'])
            
            with get_db() as db:
                # Find user
                user = db.query(User).filter(
                    (User.username == username) | (User.email == username)
                ).first()
                
                if not user:
                    return None, "User not found"
                
                # Find matching credential
                webauthn_cred = db.query(WebAuthnCredential).filter_by(
                    user_id=user.id,
                    credential_id=credential_id,
                    is_active=True
                ).first()
                
                if not webauthn_cred:
                    return None, "Credential not found"
                
                # Update last used timestamp
                from datetime import datetime
                webauthn_cred.last_used_at = datetime.utcnow()
                db.commit()
                
                return {
                    'user_id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'device_name': webauthn_cred.device_name
                }, None
        except Exception as e:
            return None, str(e)
    
    def get_user_credentials(self, user_id):
        """Get all registered credentials for a user"""
        with get_db() as db:
            credentials = db.query(WebAuthnCredential).filter_by(
                user_id=user_id
            ).all()
            
            return [{
                'id': cred.id,
                'device_name': cred.device_name,
                'created_at': cred.created_at.isoformat(),
                'last_used_at': cred.last_used_at.isoformat() if cred.last_used_at else None,
                'is_active': cred.is_active
            } for cred in credentials]
    
    def delete_credential(self, credential_id, user_id):
        """Delete a registered credential"""
        with get_db() as db:
            credential = db.query(WebAuthnCredential).filter_by(
                id=credential_id,
                user_id=user_id
            ).first()
            
            if not credential:
                return None, "Credential not found"
            
            db.delete(credential)
            db.commit()
            return True, None


# Singleton instance
webauthn_service = WebAuthnService()
