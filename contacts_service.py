"""
Contacts Management Service
Handles contact CRUD operations and storage
"""

from database import get_db, Base
from sqlalchemy import Column, Integer, String, DateTime, Text
from datetime import datetime

class Contact(Base):
    __tablename__ = 'contacts'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, nullable=False)
    name = Column(String(200), nullable=False)
    email = Column(String(200))
    phone = Column(String(50))
    company = Column(String(200))
    notes = Column(Text)
    favorite = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ContactsService:
    def create_contact(self, user_id, name, email=None, phone=None, company=None, notes=None):
        """Create new contact"""
        with get_db() as db:
            contact = Contact(
                user_id=user_id,
                name=name,
                email=email,
                phone=phone,
                company=company,
                notes=notes
            )
            db.add(contact)
            db.commit()
            db.refresh(contact)
            return self._contact_to_dict(contact)
    
    def get_contacts(self, user_id, search=None, favorites_only=False):
        """Get all contacts for user with optional filtering"""
        with get_db() as db:
            query = db.query(Contact).filter_by(user_id=user_id)
            
            if favorites_only:
                query = query.filter_by(favorite=1)
            
            if search:
                search_term = f"%{search}%"
                query = query.filter(
                    (Contact.name.ilike(search_term)) |
                    (Contact.email.ilike(search_term)) |
                    (Contact.phone.ilike(search_term)) |
                    (Contact.company.ilike(search_term))
                )
            
            contacts = query.order_by(Contact.name).all()
            return [self._contact_to_dict(c) for c in contacts]
    
    def get_contact(self, contact_id, user_id):
        """Get single contact by ID"""
        with get_db() as db:
            contact = db.query(Contact).filter_by(id=contact_id, user_id=user_id).first()
            return self._contact_to_dict(contact) if contact else None
    
    def update_contact(self, contact_id, user_id, **kwargs):
        """Update contact details"""
        with get_db() as db:
            contact = db.query(Contact).filter_by(id=contact_id, user_id=user_id).first()
            if not contact:
                return None
            
            for key, value in kwargs.items():
                if hasattr(contact, key) and key != 'id':
                    setattr(contact, key, value)
            
            db.commit()
            db.refresh(contact)
            return self._contact_to_dict(contact)
    
    def delete_contact(self, contact_id, user_id):
        """Delete contact"""
        with get_db() as db:
            contact = db.query(Contact).filter_by(id=contact_id, user_id=user_id).first()
            if contact:
                db.delete(contact)
                db.commit()
                return True
            return False
    
    def toggle_favorite(self, contact_id, user_id):
        """Toggle contact favorite status"""
        with get_db() as db:
            contact = db.query(Contact).filter_by(id=contact_id, user_id=user_id).first()
            if not contact:
                return None
            
            # Toggle favorite
            new_favorite = 1 if contact.favorite == 0 else 0
            db.query(Contact).filter_by(id=contact_id).update({'favorite': new_favorite})
            db.commit()
            db.refresh(contact)
            return self._contact_to_dict(contact)
    
    def _contact_to_dict(self, contact):
        """Convert contact model to dictionary"""
        return {
            'id': contact.id,
            'user_id': contact.user_id,
            'name': contact.name,
            'email': contact.email,
            'phone': contact.phone,
            'company': contact.company,
            'notes': contact.notes,
            'favorite': contact.favorite == 1,
            'created_at': contact.created_at.isoformat() if contact.created_at else None,
            'updated_at': contact.updated_at.isoformat() if contact.updated_at else None
        }

contacts_service = ContactsService()
