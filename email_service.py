"""
Email Management Service - Gmail Integration
Handles inbox, compose, send, and email operations
"""

import os
import base64
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from typing import Optional, List
import json

class EmailService:
    def __init__(self):
        self.gmail_client = None
        # SMTP Configuration
        self.smtp_host = os.environ.get('SMTP_HOST', 'smtp.gmail.com')
        self.smtp_port = int(os.environ.get('SMTP_PORT', '587'))
        self.smtp_username = os.environ.get('SMTP_USERNAME', '')
        self.smtp_password = os.environ.get('SMTP_PASSWORD', '')
        self.from_email = os.environ.get('FROM_EMAIL', self.smtp_username)
        self.from_name = os.environ.get('FROM_NAME', 'ELARA')
    
    def is_configured(self) -> bool:
        """Check if SMTP is properly configured"""
        return bool(self.smtp_username and self.smtp_password)
    
    def send_email(
        self,
        to_email: str,
        subject: str,
        html_body: str,
        text_body: Optional[str] = None
    ) -> tuple[bool, str]:
        """Send an email via SMTP"""
        if not self.is_configured():
            return False, "Email service not configured. Set SMTP_USERNAME and SMTP_PASSWORD."
        
        try:
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self.from_name} <{self.from_email}>"
            msg['To'] = to_email
            
            if text_body:
                part1 = MIMEText(text_body, 'plain')
                msg.attach(part1)
            
            part2 = MIMEText(html_body, 'html')
            msg.attach(part2)
            
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_username, self.smtp_password)
                server.sendmail(self.from_email, to_email, msg.as_string())
            
            return True, "Email sent successfully"
            
        except Exception as e:
            return False, f"Failed to send email: {str(e)}"
    
    def send_password_reset_email(
        self,
        to_email: str,
        reset_token: str,
        base_url: str
    ) -> tuple[bool, str]:
        """Send password reset email with reset link"""
        reset_url = f"{base_url}/reset-password?token={reset_token}"
        
        subject = "ELARA - Password Reset Request"
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: 'Courier New', monospace;
                    background: #1a1a1a;
                    padding: 20px;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 20px;
                    padding: 40px;
                }}
                h1 {{
                    color: #ffffff;
                    text-align: center;
                    font-size: 3rem;
                    letter-spacing: 8px;
                    margin-bottom: 30px;
                }}
                p {{
                    color: rgba(255, 255, 255, 0.9);
                    line-height: 1.6;
                    margin-bottom: 20px;
                }}
                .reset-button {{
                    display: block;
                    width: fit-content;
                    margin: 30px auto;
                    padding: 15px 40px;
                    background: linear-gradient(135deg, #ffb6c1 0%, #daa520 50%, #ffdab9 100%);
                    color: #ffffff;
                    text-decoration: none;
                    border-radius: 50px;
                    font-size: 1.2rem;
                    letter-spacing: 3px;
                }}
                .footer {{
                    color: rgba(255, 255, 255, 0.5);
                    font-size: 0.85rem;
                    text-align: center;
                    margin-top: 30px;
                    padding-top: 20px;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <h1>ELARA</h1>
                <p>Hello,</p>
                <p>You requested to reset your password. Click the button below to create a new password:</p>
                <a href="{reset_url}" class="reset-button">reset password</a>
                <p>This link will expire in 1 hour.</p>
                <p>If you didn't request this, you can safely ignore this email.</p>
                <div class="footer">
                    <p>This is an automated message from ELARA.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_body = f"""
        ELARA - Password Reset Request
        
        You requested to reset your password.
        
        Click this link to create a new password:
        {reset_url}
        
        This link will expire in 1 hour.
        
        If you didn't request this, you can safely ignore this email.
        """
        
        return self.send_email(to_email, subject, html_body, text_body)
    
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
