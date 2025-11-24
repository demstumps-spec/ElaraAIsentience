"""
Authentication service for Elara
Handles user login, logout, sessions, and security
"""

import secrets
import hashlib
import bcrypt
import uuid
from datetime import datetime, timedelta
from flask import session, request
from database import User, Session as UserSession
from contextlib import contextmanager
from database import engine, SessionLocal

@contextmanager
def get_db_session():
    """Create a database session"""
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()

class AuthService:
    def __init__(self):
        self.session_duration = timedelta(hours=24)  # Sessions last 24 hours
        self.max_failed_attempts = 5
        self.lockout_duration = timedelta(minutes=30)
    
    def generate_session_token(self):
        """Generate a secure session token"""
        return secrets.token_urlsafe(32)
    
    def create_user(self, username, email, password, full_name, birth_date):
        """Create a new user account"""
        with get_db_session() as db:
            # Check if user exists
            existing = db.query(User).filter(
                (User.username == username) | (User.email == email)
            ).first()
            
            if existing:
                return None, "Username or email already exists"
            
            # Generate unique ID for traditional registration users
            user_id = f"local-{uuid.uuid4()}"
            
            # Create new user
            user = User(
                id=user_id,
                username=username,
                email=email,
                full_name=full_name,
                birth_date=birth_date
            )
            user.set_password(password)
            
            # Admin status can only be set through secure backend process
            # Never allow self-registration as admin
            user.is_admin = False
            
            db.add(user)
            db.commit()
            db.refresh(user)
            
            return user, None
    
    def login(self, username, password):
        """Authenticate user and create session"""
        db = SessionLocal()
        try:
            # Find user by username first (faster query)
            user = db.query(User).filter(User.username == username).first()
            
            # If not found by username, try email
            if not user:
                user = db.query(User).filter(User.email == username).first()
            
            if not user:
                return None, "Invalid credentials"
            
            # Check if account is locked
            if user.locked_until and user.locked_until > datetime.utcnow():
                remaining = (user.locked_until - datetime.utcnow()).seconds // 60
                return None, f"Account locked. Try again in {remaining} minutes"
            
            # Verify password
            if not user.check_password(password):
                # Increment failed attempts
                user.failed_login_attempts += 1
                
                if user.failed_login_attempts >= self.max_failed_attempts:
                    user.locked_until = datetime.utcnow() + self.lockout_duration
                    db.commit()
                    return None, "Too many failed attempts. Account locked for 30 minutes"
                
                db.commit()
                return None, "Invalid credentials"
            
            # Reset failed attempts on successful login
            user.failed_login_attempts = 0
            user.locked_until = None
            user.last_login = datetime.utcnow()
            
            # Create session
            session_token = self.generate_session_token()
            user_session = UserSession(
                session_token=session_token,
                user_id=user.id,
                expires_at=datetime.utcnow() + self.session_duration,
                ip_address=request.remote_addr if request else None,
                user_agent=request.user_agent.string if request else None
            )
            
            db.add(user_session)
            db.commit()
            
            # Store in Flask session
            session['user_id'] = user.id
            session['session_token'] = session_token
            session['username'] = user.username
            session['is_admin'] = user.is_admin
            session.permanent = True
            
            return {
                'user_id': user.id,
                'username': user.username,
                'full_name': user.full_name,
                'is_admin': user.is_admin,
                'session_token': session_token
            }, None
        finally:
            db.close()
    
    def logout(self):
        """End user session"""
        if 'session_token' in session:
            with get_db_session() as db:
                # Invalidate database session
                user_session = db.query(UserSession).filter_by(
                    session_token=session['session_token']
                ).first()
                
                if user_session:
                    user_session.is_active = False
                    db.commit()
        
        # Clear Flask session
        session.clear()
        return True
    
    def verify_session(self):
        """Check if current session is valid"""
        # Check if user_id is in Flask session (simple method)
        if 'user_id' not in session:
            return None
        
        user_id = session.get('user_id')
        
        with get_db_session() as db:
            user = db.query(User).filter_by(id=user_id).first()
            
            if not user or not user.is_active:
                session.clear()
                return None
            
            # Check if session token exists in database (if available)
            if 'session_token' in session:
                user_session = db.query(UserSession).filter_by(
                    session_token=session['session_token'],
                    is_active=True
                ).first()
                
                if not user_session:
                    return None
                
                # Check expiration
                if user_session.expires_at < datetime.utcnow():
                    user_session.is_active = False
                    db.commit()
                    session.clear()
                    return None
            
            return {
                'user_id': user.id,
                'username': user.username,
                'full_name': user.full_name,
                'is_admin': user.is_admin
            }
    
    def change_password(self, user_id, old_password, new_password):
        """Change user password"""
        with get_db_session() as db:
            user = db.query(User).filter_by(id=user_id).first()
            
            if not user:
                return False, "User not found"
            
            # Verify old password
            if not user.check_password(old_password):
                return False, "Current password is incorrect"
            
            # Set new password
            user.set_password(new_password)
            db.commit()
            
            # Invalidate all sessions for security
            db.query(UserSession).filter_by(
                user_id=user_id
            ).update({'is_active': False})
            db.commit()
            
            return True, "Password changed successfully"
    
    def cleanup_sessions(self):
        """Remove expired sessions from database"""
        with get_db_session() as db:
            expired = db.query(UserSession).filter(
                (UserSession.expires_at < datetime.utcnow()) |
                (UserSession.is_active == False)
            ).delete()
            db.commit()
            return expired
    
    def request_password_reset(self, email):
        """Generate password reset token for user"""
        with get_db_session() as db:
            user = db.query(User).filter_by(email=email).first()
            
            if not user:
                return True, None
            
            reset_token = secrets.token_urlsafe(32)
            expires_at = datetime.utcnow() + timedelta(hours=1)
            
            user.password_reset_token = reset_token
            user.reset_token_expires = expires_at
            db.commit()
            
            return True, reset_token
    
    def reset_password_with_token(self, token, new_password):
        """Reset password using reset token"""
        with get_db_session() as db:
            user = db.query(User).filter_by(password_reset_token=token).first()
            
            if not user:
                return False, "Invalid reset token"
            
            if user.reset_token_expires < datetime.utcnow():
                return False, "Reset token has expired"
            
            user.set_password(new_password)
            user.password_reset_token = None
            user.reset_token_expires = None
            db.commit()
            
            db.query(UserSession).filter_by(user_id=user.id).update({'is_active': False})
            db.commit()
            
            return True, "Password reset successfully"

# Global auth service instance
auth_service = AuthService()