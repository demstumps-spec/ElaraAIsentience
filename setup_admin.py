"""
Secure admin setup - run this once on server with environment variable
Usage: ADMIN_PASSWORD=<secure_password> python setup_admin.py
"""

import os
import sys
from auth_service import auth_service
from database import get_db_session, User

def setup_admin():
    # Get password from environment variable only
    admin_password = os.environ.get('ADMIN_PASSWORD')
    if not admin_password:
        print("Error: ADMIN_PASSWORD environment variable must be set")
        print("Usage: ADMIN_PASSWORD=<secure_password> python setup_admin.py")
        sys.exit(1)
    
    with get_db_session() as db:
        # Check if admin already exists
        existing = db.query(User).filter_by(username="samantha").first()
        if existing:
            print("Admin user already exists")
            return
        
        # Create admin account directly in database
        admin = User(
            username="samantha",
            email="samantha@elara.ai",
            full_name="Samantha Ann Monnier",
            birth_date="1995-07-26",
            is_admin=True,  # Set admin directly
            is_active=True
        )
        admin.set_password(admin_password)
        
        db.add(admin)
        db.commit()
        
        print("✨ Admin account created successfully")
        print("Username: samantha")
        print("Please keep your password secure")

if __name__ == "__main__":
    setup_admin()