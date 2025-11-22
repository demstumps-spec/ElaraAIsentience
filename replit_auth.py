"""
Replit Auth integration using OpenID Connect
Handles user authentication via Replit's OAuth provider
"""

import jwt
import os
from functools import wraps
from urllib.parse import urlencode

from flask import g, session, redirect, request, url_for
from flask_login import LoginManager, login_user, logout_user, current_user
from database import User, SessionLocal

login_manager = LoginManager()

@login_manager.user_loader
def load_user(user_id):
    db = SessionLocal()
    user = db.query(User).filter_by(id=user_id).first()
    db.close()
    return user


def save_user(user_claims):
    """Save or update user from Replit OAuth claims"""
    db = SessionLocal()
    try:
        user = db.query(User).filter_by(id=user_claims['sub']).first()
        
        if not user:
            user = User(
                id=user_claims['sub'],
                email=user_claims.get('email'),
                first_name=user_claims.get('first_name'),
                last_name=user_claims.get('last_name'),
                profile_image_url=user_claims.get('profile_image_url'),
                is_active=True
            )
            db.add(user)
        else:
            user.email = user_claims.get('email')
            user.first_name = user_claims.get('first_name')
            user.last_name = user_claims.get('last_name')
            user.profile_image_url = user_claims.get('profile_image_url')
        
        db.commit()
        db.refresh(user)
        return user
    finally:
        db.close()


def require_login(f):
    """Decorator to require authentication for routes"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated:
            session['next_url'] = request.url
            return redirect(url_for('login_route'))
        return f(*args, **kwargs)
    return decorated_function


def get_issuer_url():
    """Get the Replit OAuth issuer URL"""
    return os.environ.get('ISSUER_URL', 'https://replit.com/oidc')


def setup_replit_auth(app):
    """Initialize Replit Auth for the Flask app"""
    login_manager.init_app(app)
    
    # Set up session configuration
    app.config['SESSION_PERMANENT'] = True
    app.config['SESSION_COOKIE_SECURE'] = False
    app.config['SESSION_COOKIE_HTTPONLY'] = False
    app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
