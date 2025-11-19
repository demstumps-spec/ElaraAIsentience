"""
Check if admin account exists in database
"""

from database import get_db, User

def check_admin():
    with get_db() as db:
        # Check for any admin accounts
        admins = db.query(User).filter_by(is_admin=True).all()
        
        if admins:
            print(f"Found {len(admins)} admin account(s):")
            for admin in admins:
                print(f"  - Username: {admin.username}, Name: {admin.full_name}")
        else:
            print("No admin accounts found.")
            print("To create admin account, run:")
            print("  ADMIN_PASSWORD=<secure_password> python setup_admin.py")
        
        # Check for regular users
        users = db.query(User).filter_by(is_admin=False).all()
        if users:
            print(f"\nFound {len(users)} regular user(s):")
            for user in users:
                print(f"  - Username: {user.username}, Name: {user.full_name}")

if __name__ == "__main__":
    check_admin()