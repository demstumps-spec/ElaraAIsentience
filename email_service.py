"""
Email Management Service - Gmail Integration
Handles inbox, compose, send, and email operations
"""

import os
import base64
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
import json

class EmailService:
    def __init__(self):
        self.gmail_client = None
    
    async def get_gmail_client(self):
        """Get authenticated Gmail client (JavaScript implementation via API)"""
        # This will be called from JavaScript integration
        pass
    
    def decode_email_body(self, payload):
        """Decode email body from Gmail format"""
        if 'body' in payload and 'data' in payload['body']:
            return base64.urlsafe_b64decode(payload['body']['data']).decode('utf-8')
        
        if 'parts' in payload:
            for part in payload['parts']:
                if part['mimeType'] == 'text/plain':
                    if 'data' in part['body']:
                        return base64.urlsafe_b64decode(part['body']['data']).decode('utf-8')
                elif part['mimeType'] == 'text/html':
                    if 'data' in part['body']:
                        return base64.urlsafe_b64decode(part['body']['data']).decode('utf-8')
        
        return ""
    
    def get_header(self, headers, name):
        """Extract header value by name"""
        for header in headers:
            if header['name'].lower() == name.lower():
                return header['value']
        return ""
    
    def parse_email(self, message):
        """Parse Gmail API message into readable format"""
        headers = message['payload']['headers']
        
        return {
            'id': message['id'],
            'thread_id': message['threadId'],
            'subject': self.get_header(headers, 'Subject'),
            'from': self.get_header(headers, 'From'),
            'to': self.get_header(headers, 'To'),
            'date': self.get_header(headers, 'Date'),
            'snippet': message.get('snippet', ''),
            'body': self.decode_email_body(message['payload']),
            'labels': message.get('labelIds', []),
            'unread': 'UNREAD' in message.get('labelIds', [])
        }

email_service = EmailService()
