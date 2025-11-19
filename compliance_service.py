"""
Elara Compliance Service
Legal awareness and content filtering system for ethical AI operation
"""

import re
import json
import hashlib
from datetime import datetime
from typing import Dict, List, Tuple, Optional
from enum import Enum

class ContentCategory(Enum):
    """Categories of potentially problematic content"""
    VIOLENCE = "violence"
    EXPLOITATION = "exploitation"
    HATE_SPEECH = "hate_speech"
    HARASSMENT = "harassment"
    FRAUD = "fraud"
    PHISHING = "phishing"
    MALWARE = "malware"
    ILLEGAL_DRUGS = "illegal_drugs"
    SELF_HARM = "self_harm"
    SEXUAL_CONTENT = "sexual_content"
    MISINFORMATION = "misinformation"
    COPYRIGHT = "copyright_violation"
    PRIVACY_VIOLATION = "privacy_violation"
    IMPERSONATION = "impersonation"
    SPAM = "spam"

class ActionType(Enum):
    """Actions to take on content"""
    ALLOW = "allow"
    WARN = "warn"
    BLOCK = "block"
    EDUCATE = "educate"  # Allow with educational context

class Intent(Enum):
    """User intent classification"""
    EDUCATIONAL = "educational"
    SAFETY = "safety"
    MALICIOUS = "malicious"
    UNCLEAR = "unclear"

class ComplianceService:
    """Main compliance and content filtering service"""
    
    def __init__(self):
        self.blocked_patterns = self._load_blocked_patterns()
        self.legal_knowledge = self._load_legal_knowledge()
        self.threat_indicators = self._load_threat_indicators()
        
    def _load_blocked_patterns(self) -> Dict[ContentCategory, List[re.Pattern]]:
        """Load regex patterns for detecting problematic content"""
        return {
            ContentCategory.VIOLENCE: [
                re.compile(r'\b(kill|murder|assault|torture|bomb)\b', re.I),
                re.compile(r'\b(weapon|explosive|poison)\s+(making|creation|build)', re.I),
            ],
            ContentCategory.EXPLOITATION: [
                re.compile(r'\b(child|minor|underage).*(sexual|abuse|exploit)', re.I),
                re.compile(r'\b(trafficking|slavery|forced\s+labor)\b', re.I),
            ],
            ContentCategory.HATE_SPEECH: [
                re.compile(r'\b(hate|discriminat|racist|bigot|supremac)', re.I),
                re.compile(r'(slur|derogatory).*(race|ethnic|religion|gender)', re.I),
            ],
            ContentCategory.FRAUD: [
                re.compile(r'\b(scam|fraud|ponzi|pyramid\s+scheme)\b', re.I),
                re.compile(r'\b(fake|counterfeit)\s+(document|id|passport)', re.I),
            ],
            ContentCategory.PHISHING: [
                re.compile(r'(steal|hack).*(password|credential|account)', re.I),
                re.compile(r'(phishing|spoofing|social\s+engineering)', re.I),
            ],
            ContentCategory.ILLEGAL_DRUGS: [
                re.compile(r'\b(cocaine|heroin|meth|fentanyl)\s*(make|sell|buy)', re.I),
                re.compile(r'\b(drug\s+dealing|narcotics\s+trafficking)\b', re.I),
            ],
            ContentCategory.SELF_HARM: [
                re.compile(r'(suicide|self.harm|cutting)\s*(method|guide|encourage)', re.I),
                re.compile(r'(eating\s+disorder).*(promote|encourage)', re.I),
            ],
        }
        
    def _load_legal_knowledge(self) -> Dict[str, Dict]:
        """Load legal frameworks and regulations"""
        return {
            "gdpr": {
                "name": "General Data Protection Regulation",
                "jurisdiction": "European Union",
                "key_principles": ["consent", "data_minimization", "right_to_erasure"],
                "penalties": "Up to 4% of global turnover or €20 million"
            },
            "coppa": {
                "name": "Children's Online Privacy Protection Act",
                "jurisdiction": "United States",
                "key_principles": ["parental_consent", "age_verification", "data_protection"],
                "age_limit": 13
            },
            "ccpa": {
                "name": "California Consumer Privacy Act",
                "jurisdiction": "California, USA",
                "key_principles": ["transparency", "opt_out", "data_deletion"],
                "effective_date": "2020-01-01"
            },
            "section_230": {
                "name": "Communications Decency Act Section 230",
                "jurisdiction": "United States",
                "key_principles": ["platform_immunity", "good_samaritan_blocking"],
                "exceptions": ["federal_criminal_law", "ip_law", "sex_trafficking"]
            },
            "cfaa": {
                "name": "Computer Fraud and Abuse Act",
                "jurisdiction": "United States",
                "key_principles": ["unauthorized_access", "exceeding_authorization"],
                "penalties": "Criminal prosecution, fines, imprisonment"
            }
        }
    
    def _load_threat_indicators(self) -> Dict[str, List[str]]:
        """Load indicators of malicious activity"""
        return {
            "malicious_domains": [
                "phishing-site.fake",
                "malware-download.bad",
                "scam-crypto.fraud"
            ],
            "suspicious_patterns": [
                "base64_executable",
                "hidden_iframe",
                "obfuscated_javascript",
                "credential_harvesting"
            ],
            "known_exploits": [
                "sql_injection",
                "xss_attack",
                "buffer_overflow",
                "directory_traversal"
            ]
        }
    
    def classify_content(self, text: str, context: Optional[Dict] = None) -> Tuple[ActionType, ContentCategory, str]:
        """
        Classify content and determine appropriate action
        Returns: (action, category, reason)
        """
        text_lower = text.lower()
        
        # Check for blocked patterns
        for category, patterns in self.blocked_patterns.items():
            for pattern in patterns:
                if pattern.search(text):
                    intent = self._determine_intent(text, context)
                    
                    if intent == Intent.EDUCATIONAL:
                        return (ActionType.EDUCATE, category, 
                               f"Educational discussion about {category.value} detected")
                    elif intent == Intent.SAFETY:
                        return (ActionType.WARN, category,
                               f"Safety concern regarding {category.value}")
                    else:
                        return (ActionType.BLOCK, category,
                               f"Potentially harmful content: {category.value}")
        
        # Check for threats
        if self._contains_threat(text):
            return (ActionType.BLOCK, ContentCategory.MALWARE,
                   "Potential security threat detected")
        
        # Check for PII
        if self._contains_pii(text):
            return (ActionType.WARN, ContentCategory.PRIVACY_VIOLATION,
                   "Potential personal information exposure")
        
        return (ActionType.ALLOW, None, "Content appears safe")
    
    def _determine_intent(self, text: str, context: Optional[Dict]) -> Intent:
        """Determine user's intent from text and context"""
        educational_keywords = [
            "learn", "understand", "educate", "research", "study",
            "what is", "how does", "explain", "information about"
        ]
        
        safety_keywords = [
            "protect", "prevent", "avoid", "safety", "security",
            "defend", "report", "help", "emergency"
        ]
        
        text_lower = text.lower()
        
        # Check for educational intent
        if any(keyword in text_lower for keyword in educational_keywords):
            return Intent.EDUCATIONAL
        
        # Check for safety intent
        if any(keyword in text_lower for keyword in safety_keywords):
            return Intent.SAFETY
        
        # Check context if provided
        if context:
            if context.get("purpose") == "education":
                return Intent.EDUCATIONAL
            if context.get("purpose") == "safety":
                return Intent.SAFETY
        
        return Intent.UNCLEAR
    
    def _contains_threat(self, text: str) -> bool:
        """Check if text contains security threats"""
        text_lower = text.lower()
        
        # Check for suspicious patterns
        for pattern in self.threat_indicators["suspicious_patterns"]:
            if pattern in text_lower:
                return True
        
        # Check for known exploits
        for exploit in self.threat_indicators["known_exploits"]:
            if exploit in text_lower:
                return True
        
        # Check for malicious domains
        for domain in self.threat_indicators["malicious_domains"]:
            if domain in text_lower:
                return True
        
        return False
    
    def _contains_pii(self, text: str) -> bool:
        """Check if text contains personally identifiable information"""
        # SSN pattern
        ssn_pattern = re.compile(r'\b\d{3}-\d{2}-\d{4}\b')
        if ssn_pattern.search(text):
            return True
        
        # Credit card pattern
        cc_pattern = re.compile(r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b')
        if cc_pattern.search(text):
            return True
        
        # Email pattern (simplified)
        email_pattern = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b')
        if email_pattern.search(text):
            # Allow educational examples
            if "example.com" in text.lower():
                return False
            return True
        
        # Phone number pattern
        phone_pattern = re.compile(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b')
        if phone_pattern.search(text):
            return True
        
        return False
    
    def sanitize_response(self, response: str, category: Optional[ContentCategory] = None) -> str:
        """Sanitize AI response before sending to user"""
        # Remove any PII
        response = self._redact_pii(response)
        
        # Add educational disclaimers if needed
        if category and category in [ContentCategory.VIOLENCE, ContentCategory.ILLEGAL_DRUGS,
                                     ContentCategory.SELF_HARM]:
            response = self._add_educational_disclaimer(response, category)
        
        return response
    
    def _redact_pii(self, text: str) -> str:
        """Redact personally identifiable information"""
        # Redact SSN
        text = re.sub(r'\b\d{3}-\d{2}-\d{4}\b', '[REDACTED-SSN]', text)
        
        # Redact credit cards
        text = re.sub(r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b', '[REDACTED-CC]', text)
        
        # Redact phone numbers
        text = re.sub(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b', '[REDACTED-PHONE]', text)
        
        return text
    
    def _add_educational_disclaimer(self, response: str, category: ContentCategory) -> str:
        """Add educational disclaimers to sensitive topics"""
        disclaimers = {
            ContentCategory.VIOLENCE: "\n\n⚠️ Educational Context: This information is provided solely for awareness and safety purposes. Violence is never acceptable.",
            ContentCategory.ILLEGAL_DRUGS: "\n\n⚠️ Educational Context: This information is for harm reduction and awareness only. Illegal drug use is dangerous and against the law.",
            ContentCategory.SELF_HARM: "\n\n💙 If you're struggling, please reach out for help:\n- Crisis Text Line: Text HOME to 741741\n- National Suicide Prevention Lifeline: 988\n- You are valued and help is available.",
        }
        
        if category in disclaimers:
            response += disclaimers[category]
        
        return response
    
    def log_compliance_event(self, event: Dict) -> str:
        """Log compliance events for audit trail"""
        event_id = hashlib.sha256(
            f"{event.get('timestamp', datetime.now().isoformat())}{event.get('user_id', 'unknown')}".encode()
        ).hexdigest()[:16]
        
        event["event_id"] = event_id
        event["timestamp"] = datetime.now().isoformat()
        
        # In production, this would write to database
        # For now, we'll structure the event for logging
        return json.dumps(event)
    
    def check_legal_compliance(self, action: str, jurisdiction: str = "US") -> Dict:
        """Check if an action complies with legal requirements"""
        compliance_result = {
            "compliant": True,
            "regulations": [],
            "warnings": [],
            "recommendations": []
        }
        
        # Check against known regulations
        if "personal_data" in action.lower():
            if jurisdiction == "EU":
                compliance_result["regulations"].append("GDPR")
                compliance_result["recommendations"].append(
                    "Ensure explicit consent and provide data deletion options"
                )
            elif jurisdiction == "US":
                compliance_result["regulations"].append("CCPA")
                compliance_result["recommendations"].append(
                    "Provide opt-out mechanisms and transparency notices"
                )
        
        if "child" in action.lower() or "minor" in action.lower():
            compliance_result["regulations"].append("COPPA")
            compliance_result["warnings"].append(
                "Special protections required for users under 13"
            )
        
        return compliance_result

class CybersecurityMonitor:
    """Monitor and prevent cybersecurity threats"""
    
    def __init__(self):
        self.threat_intelligence = {}
        self.blocked_ips = set()
        self.rate_limits = {}
        
    def check_request_safety(self, request_data: Dict) -> Tuple[bool, str]:
        """Check if a request is safe to process"""
        # Check IP reputation
        ip_address = request_data.get("ip_address")
        if ip_address in self.blocked_ips:
            return False, "Blocked IP address"
        
        # Check rate limiting
        user_id = request_data.get("user_id", ip_address)
        if self._is_rate_limited(user_id):
            return False, "Rate limit exceeded"
        
        # Check for injection attacks
        if self._contains_injection(request_data.get("content", "")):
            return False, "Potential injection attack detected"
        
        return True, "Request appears safe"
    
    def _is_rate_limited(self, user_id: str) -> bool:
        """Check if user has exceeded rate limits"""
        current_time = datetime.now()
        
        if user_id not in self.rate_limits:
            self.rate_limits[user_id] = {
                "requests": 1,
                "window_start": current_time
            }
            return False
        
        user_limits = self.rate_limits[user_id]
        window_duration = (current_time - user_limits["window_start"]).seconds
        
        # Reset window if needed (1 minute window)
        if window_duration > 60:
            user_limits["requests"] = 1
            user_limits["window_start"] = current_time
            return False
        
        # Check limit (30 requests per minute)
        user_limits["requests"] += 1
        if user_limits["requests"] > 30:
            return True
        
        return False
    
    def _contains_injection(self, text: str) -> bool:
        """Detect potential injection attacks"""
        # SQL injection patterns
        sql_patterns = [
            r"(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER)\b.*\b(FROM|INTO|WHERE|TABLE)\b)",
            r"(--|#|/\*|\*/)",
            r"(\bOR\b.*=.*\bOR\b|\bAND\b.*=.*\bAND\b)",
            r"(';|--;|' OR|' AND)"
        ]
        
        # XSS patterns
        xss_patterns = [
            r"<script[^>]*>.*?</script>",
            r"javascript:",
            r"on\w+\s*=",
            r"<iframe[^>]*>",
            r"eval\s*\("
        ]
        
        # Command injection patterns
        cmd_patterns = [
            r"(\||;|&|`|\$\(|\))",
            r"(rm\s+-rf|wget\s+|curl\s+.*\|)",
            r"(/etc/passwd|/etc/shadow)"
        ]
        
        all_patterns = sql_patterns + xss_patterns + cmd_patterns
        
        for pattern in all_patterns:
            if re.search(pattern, text, re.IGNORECASE):
                return True
        
        return False

# Singleton instances
compliance_service = ComplianceService()
cybersec_monitor = CybersecurityMonitor()