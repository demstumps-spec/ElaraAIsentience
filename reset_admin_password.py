"""
Reset admin password securely
Usage: ADMIN_PASSWORD=<new_secure_password> python reset_admin_password.py
"""

import os
import sys
from database import get_db, User

def reset_admin_password():
    # Get new password from environment variable only
    new_password = os.environ.get('ADMIN_PASSWORD')
    if not new_password:
        print("Error: ADMIN_PASSWORD environment variable must be set")
        print("Usage: ADMIN_PASSWORD=<new_secure_password> python reset_admin_password.py")
        print("\nIMPORTANT: The previous password was exposed and must be changed!")
        sys.exit(1)
    
    with get_db() as db:
        # Find admin account
        admin = db.query(User).filter_by(username="samantha", is_admin=True).first()
        
        if not admin:
            print("Error: Admin account not found")
            sys.exit(1)
        
        # Reset password
        admin.set_password(new_password)
        
        # Clear any existing sessions for security
        from database import Session as UserSession
        db.query(UserSession).filter_by(user_id=admin.id).delete()
        
        db.commit()
        
        print("✨ Admin password reset successfully")
        print("Username: samantha")
        print("All existing sessions have been terminated for security")
        print("Please log in with your new password")

if __name__ == "__main__":
    reset_admin_password()